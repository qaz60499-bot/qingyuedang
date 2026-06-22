import { describe, expect, it } from 'vitest'
import type { AppSettings, ParsedDocument } from '../app/types'
import { updateSourceDocument } from '../editors/documentEditing'
import { sortTableRows } from '../editors/tableEditing'
import { detectFileKind, formatBytes } from '../file-core/detect'
import { getLottieMetadata } from '../parsers/lottie'
import { parsePdf } from '../parsers/parsePdf'
import { buildSandboxSrcDoc } from '../security/sandbox'
import { findMatches } from '../utils/search'

describe('file core', () => {
  it('detects supported formats by extension', () => {
    expect(detectFileKind(file('demo.docx'))).toBe('docx')
    expect(detectFileKind(file('sheet.xlsx'))).toBe('xlsx')
    expect(detectFileKind(file('notes.md'))).toBe('md')
    expect(detectFileKind(file('page.html'))).toBe('html')
    expect(detectFileKind(file('data.csv'))).toBe('csv')
    expect(detectFileKind(file('export.csv', 'application/vnd.ms-excel'))).toBe('csv')
    expect(detectFileKind(file('config.json'))).toBe('json')
    expect(detectFileKind(file('motion.lottie', 'application/zip'))).toBe('lottie')
    expect(detectFileKind(file('readme.txt'))).toBe('txt')
  })

  it('keeps unsupported formats explicit', () => {
    expect(detectFileKind(file('legacy.xls'))).toBe('unknown')
    expect(detectFileKind(file('legacy.xls', 'application/vnd.ms-excel'))).toBe('unknown')
    expect(detectFileKind(file('slides.pptx'))).toBe('unknown')
    expect(detectFileKind(file('brief.pdf', 'application/pdf'))).toBe('pdf')
  })

  it('keeps safe HTML previews script-free for outline access', () => {
    const source = buildSandboxSrcDoc('<h1>Overview</h1>')
    expect(source).toContain("default-src 'none'")
    expect(source).not.toContain('<script')
    expect(source).toContain('<h1>Overview</h1>')
  })

  it('creates a local-only PDF reading document', async () => {
    const pdfFile = file('brief.pdf', 'application/pdf')
    const document = await parsePdf(pdfFile, {
      meta: {
        id: 'pdf-test',
        name: pdfFile.name,
        kind: 'pdf',
        size: pdfFile.size,
        mime: pdfFile.type,
        lastModified: 0,
        fingerprint: 'pdf-test',
        openedAt: 0,
        warnings: [],
      },
      settings,
      report: () => undefined,
    })

    expect(document.kind).toBe('pdf')
    expect(document.viewMode).toBe('pdf')
    expect(document.pdfObjectUrl).toMatch(/^blob:/)
    URL.revokeObjectURL(document.pdfObjectUrl ?? '')
  })

  it('formats byte sizes for user-facing metadata', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(1536)).toBe('1.50 KB')
    expect(formatBytes(2 * 1024 * 1024)).toBe('2.00 MB')
  })

  it('finds case-insensitive text matches', () => {
    const matches = findMatches('Alpha beta alpha', 'ALPHA')
    expect(matches).toHaveLength(2)
    expect(matches[0].index).toBe(0)
  })

  it('sorts table rows numerically and keeps source indexes', () => {
    const rows = [
      { row: ['10', 'C'], index: 0 },
      { row: ['2', 'A'], index: 1 },
      { row: ['', 'B'], index: 2 },
    ]

    expect(sortTableRows(rows, 0, 'asc').map((item) => item.index)).toEqual([1, 0, 2])
    expect(sortTableRows(rows, 1, 'desc').map((item) => item.index)).toEqual([0, 2, 1])
    expect(rows.map((item) => item.index)).toEqual([0, 1, 2])
  })

  it('detects Lottie animation JSON metadata', () => {
    const meta = getLottieMetadata({
      v: '5.6.1',
      fr: 20,
      ip: 0,
      op: 100,
      w: 1280,
      h: 720,
      nm: 'Gift Box',
      layers: [],
    })

    expect(meta?.type).toBe('lottie')
    expect(meta?.name).toBe('Gift Box')
  })

  it('refreshes Lottie metadata after source edits', () => {
    const updated = updateSourceDocument(
      lottieDocument(),
      JSON.stringify({
        v: '5.7.0',
        fr: 30,
        ip: 0,
        op: 60,
        w: 640,
        h: 360,
        nm: 'Updated animation',
        layers: [],
      }),
      settings,
    )

    expect(updated.jsonAnimation?.name).toBe('Updated animation')
    expect(updated.jsonAnimation?.frameRate).toBe(30)
    expect(updated.jsonError).toBeUndefined()
  })

  it('clears stale JSON and animation state after invalid edits', () => {
    const updated = updateSourceDocument(lottieDocument(), '{invalid', settings)

    expect(updated.jsonValue).toBeUndefined()
    expect(updated.jsonAnimation).toBeUndefined()
    expect(updated.jsonError).toBeTruthy()
  })
})

const settings: AppSettings = {
  theme: 'system',
  fontScale: 1,
  tableDensity: 'comfortable',
  loadRemoteImages: false,
}

function lottieDocument(): ParsedDocument {
  const jsonValue = {
    v: '5.6.1',
    fr: 20,
    ip: 0,
    op: 100,
    w: 1280,
    h: 720,
    nm: 'Original animation',
    layers: [],
  }

  return {
    id: 'lottie-test',
    kind: 'lottie',
    title: 'animation.lottie',
    meta: {
      id: 'lottie-test',
      name: 'animation.lottie',
      kind: 'lottie',
      size: 100,
      mime: 'application/zip',
      lastModified: 0,
      fingerprint: 'test',
      openedAt: 0,
      warnings: [],
    },
    viewMode: 'animation',
    textContent: JSON.stringify(jsonValue),
    rawText: JSON.stringify(jsonValue),
    editableText: JSON.stringify(jsonValue),
    jsonValue,
    jsonAnimation: getLottieMetadata(jsonValue),
    warnings: [],
  }
}

function file(name: string, type = ''): File {
  return new File(['sample'], name, { type })
}
