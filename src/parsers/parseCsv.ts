import Papa from 'papaparse'
import { FILE_LIMITS } from '../app/constants'
import type { ParsedDocument, TableCellValue, TableSheet } from '../app/types'
import { createBaseDocument, readFileText, throwIfAborted, type ParseContext } from './index'

export async function parseCsv(file: File, context: ParseContext): Promise<ParsedDocument> {
  const text = await readFileText(file)
  throwIfAborted(context)
  context.report('parse', '解析 CSV 表格')

  const parsed = Papa.parse<TableCellValue[]>(text, {
    skipEmptyLines: true,
  })
  throwIfAborted(context)

  if (parsed.errors.length > 0) {
    throw new Error(`CSV 解析失败：${parsed.errors[0].message}`)
  }

  const sourceRows = parsed.data
  const visibleRows = sourceRows.slice(0, FILE_LIMITS.maxTableRows)
  const matrix = visibleRows.map((row) => normalizeRow(row).slice(0, FILE_LIMITS.maxTableCols))
  const sourceColCount = Math.max(...sourceRows.map((row) => row.length), 0)
  const sheet = matrixToSheet(file.name.replace(/\.[^.]+$/, '') || 'CSV', matrix, sourceRows.length, sourceColCount)

  return createBaseDocument(context, {
    title: file.name,
    viewMode: sheet.colCount > 4 ? 'cards' : 'table',
    textContent: matrix.map((row) => row.join(' ')).join('\n'),
    rawText: text,
    editableText: text,
    sheets: [sheet],
    activeSheetIndex: 0,
    warnings: sheet.truncated
      ? [`CSV 共有 ${sheet.rowCount} 行、${sheet.colCount} 列，当前为保护手机性能，仅载入前 ${Math.min(sheet.rowCount, FILE_LIMITS.maxTableRows)} 行、${Math.min(sheet.colCount, FILE_LIMITS.maxTableCols)} 列。`]
      : [],
  })
}

export function matrixToSheet(
  name: string,
  matrix: TableCellValue[][],
  sourceRowCount = matrix.length,
  sourceColCount = Math.max(...matrix.map((row) => row.length), 0),
): TableSheet {
  const visibleRows = matrix
  const maxCols = Math.min(
    FILE_LIMITS.maxTableCols,
    Math.max(1, sourceColCount),
  )
  const headerSource = visibleRows[0] ?? []
  const headers = Array.from({ length: maxCols }, (_, index) => {
    const value = headerSource[index]
    return value === null || value === undefined || value === '' ? `字段 ${index + 1}` : String(value)
  })
  const rows = visibleRows.slice(1).map((row) =>
    Array.from({ length: maxCols }, (_, index) => row[index] ?? ''),
  )

  return {
    name,
    headers,
    rows,
    rowCount: Math.max(0, sourceRowCount - 1),
    colCount: sourceColCount,
    truncated: sourceRowCount > FILE_LIMITS.maxTableRows || sourceColCount > FILE_LIMITS.maxTableCols,
  }
}

function normalizeRow(row: unknown[]): TableCellValue[] {
  return row.map((cell) => {
    if (cell === undefined || cell === null) {
      return ''
    }

    if (typeof cell === 'string' || typeof cell === 'number' || typeof cell === 'boolean') {
      return cell
    }

    return String(cell)
  })
}
