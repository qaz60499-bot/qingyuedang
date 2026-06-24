import type { TableCellValue, TableSheet } from '../app/types'

export interface TableRowView {
  row: TableCellValue[]
  index: number
}

export function filterTableRows(
  sheet: TableSheet | undefined,
  query: string,
  filterColumn: number | null,
  filterValue: string,
): TableRowView[] {
  if (!sheet) {
    return []
  }

  const normalizedQuery = query.trim().toLowerCase()
  const normalizedFilter = filterValue.trim().toLowerCase()

  return sheet.rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => {
      const matchesGlobal = !normalizedQuery || row.join(' ').toLowerCase().includes(normalizedQuery)
      const matchesColumn = !normalizedFilter || filterColumn === null
        ? true
        : String(row[filterColumn] ?? '').toLowerCase().includes(normalizedFilter)
      return matchesGlobal && matchesColumn
    })
}

export function paginateTableRows(rows: TableRowView[], page: number, pageSize: number): TableRowView[] {
  const safePage = clampTablePage(page, rows.length, pageSize)
  const start = (safePage - 1) * pageSize
  return rows.slice(start, start + pageSize)
}

export function clampTablePage(page: number, rowCount: number, pageSize: number): number {
  return Math.min(Math.max(1, page), getTotalTablePages(rowCount, pageSize))
}

export function getTotalTablePages(rowCount: number, pageSize: number): number {
  return Math.max(1, Math.ceil(rowCount / pageSize))
}

export function getTableRangeText(rowCount: number, page: number, pageSize: number): string {
  if (!rowCount) {
    return '无匹配行'
  }

  const safePage = clampTablePage(page, rowCount, pageSize)
  const start = (safePage - 1) * pageSize + 1
  const end = Math.min(rowCount, start + pageSize - 1)
  return `第 ${start}–${end} 行，共 ${rowCount} 行`
}
