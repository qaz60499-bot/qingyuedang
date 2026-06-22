import Papa from 'papaparse'
import { FILE_LIMITS } from '../app/constants'
import type { ParsedDocument, TableCellValue, TableSheet } from '../app/types'
import { createBaseDocument, readFileText, type ParseContext } from './index'

export async function parseCsv(file: File, context: ParseContext): Promise<ParsedDocument> {
  const text = await readFileText(file)
  context.report('parse', '解析 CSV 表格')

  const parsed = Papa.parse<TableCellValue[]>(text, {
    skipEmptyLines: true,
  })

  if (parsed.errors.length > 0) {
    throw new Error(`CSV 解析失败：${parsed.errors[0].message}`)
  }

  const matrix = parsed.data.map((row) => normalizeRow(row))
  const sheet = matrixToSheet(file.name.replace(/\.[^.]+$/, '') || 'CSV', matrix)

  return createBaseDocument(context, {
    title: file.name,
    viewMode: sheet.colCount > 4 ? 'cards' : 'table',
    textContent: matrix.map((row) => row.join(' ')).join('\n'),
    rawText: text,
    editableText: text,
    sheets: [sheet],
    activeSheetIndex: 0,
    warnings: sheet.truncated ? ['CSV 行列较多，已限制首屏渲染范围。'] : [],
  })
}

export function matrixToSheet(name: string, matrix: TableCellValue[][]): TableSheet {
  const visibleRows = matrix.slice(0, FILE_LIMITS.maxTableRows)
  const maxCols = Math.min(
    FILE_LIMITS.maxTableCols,
    Math.max(1, ...visibleRows.map((row) => row.length)),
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
    rowCount: Math.max(0, matrix.length - 1),
    colCount: maxCols,
    truncated: matrix.length > FILE_LIMITS.maxTableRows || Math.max(...matrix.map((row) => row.length), 0) > FILE_LIMITS.maxTableCols,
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
