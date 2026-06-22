import type { ParsedDocument } from '../app/types'

export function updateTableCell(
  document: ParsedDocument,
  sheetIndex: number,
  rowIndex: number,
  colIndex: number,
  value: string,
): ParsedDocument {
  const sheets = document.sheets?.map((sheet, index) => {
    if (index !== sheetIndex) {
      return sheet
    }

    const rows = sheet.rows.map((row, currentRow) => {
      if (currentRow !== rowIndex) {
        return row
      }

      return row.map((cell, currentCol) => (currentCol === colIndex ? value : cell))
    })

    return { ...sheet, rows }
  })

  return {
    ...document,
    sheets,
    textContent: sheets
      ?.map((sheet) => `${sheet.name}\n${sheet.headers.join(' ')}\n${sheet.rows.map((row) => row.join(' ')).join('\n')}`)
      .join('\n\n') ?? document.textContent,
  }
}

export function switchSheet(document: ParsedDocument, sheetIndex: number): ParsedDocument {
  return {
    ...document,
    activeSheetIndex: sheetIndex,
  }
}
