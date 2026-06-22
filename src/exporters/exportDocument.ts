import {
  Document,
  Packer,
  Paragraph,
  TextRun,
} from 'docx'
import ExcelJS from 'exceljs'
import type { ExportOption, ParsedDocument, TableSheet } from '../app/types'

export async function exportDocument(document: ParsedDocument, option: ExportOption): Promise<void> {
  const blob = await createExportBlob(document, option)
  const filename = buildExportName(document.meta.name, option.extension)
  downloadBlob(blob, filename)
}

export async function createExportBlob(document: ParsedDocument, option: ExportOption): Promise<Blob> {
  if (option.id === 'docx') {
    return createDocxBlob(document.editableText || document.textContent)
  }

  if (option.id === 'xlsx') {
    return createWorkbookBlob(document)
  }

  if (option.id === 'csv') {
    return new Blob([toCsv(getActiveSheet(document))], { type: option.mime })
  }

  if (option.id === 'json') {
    const source = document.editableText || document.rawText
    const value = JSON.parse(source)
    return new Blob([JSON.stringify(value, null, 2)], { type: option.mime })
  }

  if (option.id === 'html-clean') {
    return new Blob([document.safeHtml ?? document.editableText], { type: option.mime })
  }

  if (option.id === 'html') {
    return new Blob([document.editableText || document.safeHtml || document.rawText], { type: option.mime })
  }

  if (option.id === 'md') {
    return new Blob([document.editableText || document.rawText], { type: option.mime })
  }

  return new Blob([document.editableText || document.textContent || document.rawText], { type: option.mime })
}

function getActiveSheet(document: ParsedDocument): TableSheet {
  const sheet = document.sheets?.[document.activeSheetIndex ?? 0]
  if (!sheet) {
    throw new Error('没有可导出的表格。')
  }

  return sheet
}

async function createDocxBlob(text: string): Promise<Blob> {
  const paragraphs = text
    .split(/\n{2,}|\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(
      (line) =>
        new Paragraph({
          children: [new TextRun(line)],
          spacing: { after: 160 },
        }),
    )

  const document = new Document({
    sections: [
      {
        properties: {},
        children: paragraphs.length > 0 ? paragraphs : [new Paragraph('')],
      },
    ],
  })

  return Packer.toBlob(document)
}

async function createWorkbookBlob(document: ParsedDocument): Promise<Blob> {
  const workbook = new ExcelJS.Workbook()
  const sheets = document.sheets ?? []

  sheets.forEach((sheet) => {
    const worksheet = workbook.addWorksheet(sheet.name.slice(0, 31) || 'Sheet')

    sheet.headers.forEach((header, colIndex) => {
      worksheet.getCell(1, colIndex + 1).value = header
    })

    sheet.rows.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        worksheet.getCell(rowIndex + 2, colIndex + 1).value = cell ?? ''
      })
    })
  })

  const output = await workbook.xlsx.writeBuffer()
  return new Blob([output], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
}

function toCsv(sheet: TableSheet): string {
  return [sheet.headers, ...sheet.rows]
    .map((row) => row.map((cell) => quoteCsv(String(cell ?? ''))).join(','))
    .join('\n')
}

function quoteCsv(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`
  }

  return value
}

function buildExportName(originalName: string, extension: string): string {
  const base = originalName.replace(/\.[^.]+$/, '') || '轻阅档'
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d+Z$/, '')
    .replace('T', '_')

  return `${base}_已修改_${stamp}.${extension}`
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()

  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
