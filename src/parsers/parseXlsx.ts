import ExcelJS from 'exceljs'
import { FILE_LIMITS } from '../app/constants'
import type { ParsedDocument, TableCellValue } from '../app/types'
import { matrixToSheet } from './parseCsv'
import { createBaseDocument, throwIfAborted, type ParseContext } from './index'

export async function parseXlsx(file: File, context: ParseContext): Promise<ParsedDocument> {
  const buffer = await file.arrayBuffer()
  throwIfAborted(context)
  context.report('parse', '解析工作簿')

  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(buffer)
  throwIfAborted(context)

  const sheets = workbook.worksheets.map((worksheet) => {
    const matrix: TableCellValue[][] = []
    const rowCount = worksheet.actualRowCount || worksheet.rowCount
    const colCount = worksheet.actualColumnCount || worksheet.columnCount
    const visibleRowCount = Math.min(rowCount, FILE_LIMITS.maxTableRows)
    const visibleColCount = Math.min(colCount, FILE_LIMITS.maxTableCols)

    for (let rowIndex = 1; rowIndex <= visibleRowCount; rowIndex += 1) {
      const row: TableCellValue[] = []
      for (let colIndex = 1; colIndex <= visibleColCount; colIndex += 1) {
        row.push(normalizeExcelValue(worksheet.getCell(rowIndex, colIndex).value))
      }
      matrix.push(row)
    }

    return matrixToSheet(worksheet.name, matrix, rowCount, colCount)
  })
  throwIfAborted(context)

  if (sheets.length === 0) {
    throw new Error('工作簿中没有可读取的工作表。')
  }

  const textContent = sheets
    .map((sheet) => `${sheet.name}\n${sheet.headers.join(' ')}\n${sheet.rows.map((row) => row.join(' ')).join('\n')}`)
    .join('\n\n')

  return createBaseDocument(context, {
    title: file.name,
    viewMode: sheets[0].colCount > 4 ? 'cards' : 'table',
    textContent,
    rawText: '',
    editableText: '',
    sheets,
    activeSheetIndex: 0,
    warnings: sheets.some((sheet) => sheet.truncated)
      ? sheets
          .filter((sheet) => sheet.truncated)
          .map((sheet) => `工作表“${sheet.name}”共有 ${sheet.rowCount} 行、${sheet.colCount} 列，当前为保护手机性能，仅载入前 ${Math.min(sheet.rowCount, FILE_LIMITS.maxTableRows)} 行、${Math.min(sheet.colCount, FILE_LIMITS.maxTableCols)} 列。`)
      : [],
  })
}

function normalizeExcelValue(value: ExcelJS.CellValue): TableCellValue {
  if (value === null || value === undefined) {
    return ''
  }

  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value
  }

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10)
  }

  if (typeof value === 'object') {
    if ('result' in value) {
      return normalizeExcelValue(value.result as ExcelJS.CellValue)
    }

    if ('text' in value && typeof value.text === 'string') {
      return value.text
    }

    if ('richText' in value && Array.isArray(value.richText)) {
      return value.richText.map((part) => part.text).join('')
    }
  }

  return String(value)
}
