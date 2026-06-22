export type FileKind = 'docx' | 'xlsx' | 'md' | 'html' | 'txt' | 'csv' | 'json' | 'lottie' | 'pdf' | 'unknown'

export type ReaderViewMode =
  | 'document'
  | 'preview'
  | 'source'
  | 'table'
  | 'cards'
  | 'tree'
  | 'animation'
  | 'pdf'
  | 'text'

export type ThemeMode = 'system' | 'light' | 'dark'

export type TableCellValue = string | number | boolean | null

export interface FileMeta {
  id: string
  name: string
  kind: FileKind
  size: number
  mime: string
  lastModified: number
  fingerprint: string
  openedAt: number
  draftUpdatedAt?: number
  favorite?: boolean
  warnings: string[]
}

export interface TableSheet {
  name: string
  headers: string[]
  rows: TableCellValue[][]
  rowCount: number
  colCount: number
  truncated?: boolean
}

export interface ParsedDocument {
  id: string
  kind: FileKind
  title: string
  meta: FileMeta
  viewMode: ReaderViewMode
  textContent: string
  rawText: string
  editableText: string
  safeHtml?: string
  sheets?: TableSheet[]
  activeSheetIndex?: number
  jsonValue?: unknown
  jsonError?: string
  pdfObjectUrl?: string
  jsonAnimation?: {
    type: 'lottie'
    name: string
    width: number
    height: number
    frameRate: number
    inPoint: number
    outPoint: number
  }
  warnings: string[]
}

export interface RecentRecord {
  id: string
  name: string
  kind: FileKind
  size: number
  mime: string
  fingerprint: string
  openedAt: number
  draftUpdatedAt?: number
  favorite?: boolean
  warnings: string[]
}

export interface DraftRecord {
  id: string
  kind: FileKind
  name: string
  updatedAt: number
  document: ParsedDocument
}

export interface ReadingProgress {
  id: string
  scrollTop: number
  viewMode: ReaderViewMode
  activeSheetIndex?: number
  updatedAt: number
}

export interface AppSettings {
  theme: ThemeMode
  fontScale: number
  tableDensity: 'comfortable' | 'compact'
  loadRemoteImages: boolean
}

export interface ExportOption {
  id: string
  label: string
  extension: string
  mime: string
  warning?: string
}
