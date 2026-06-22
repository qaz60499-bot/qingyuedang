import { describe, expect, it } from 'vitest'
import { detectFileKind, formatBytes } from '../file-core/detect'
import { getLottieMetadata } from '../parsers/lottie'
import { findMatches } from '../utils/search'

describe('file core', () => {
  it('detects supported formats by extension', () => {
    expect(detectFileKind(file('demo.docx'))).toBe('docx')
    expect(detectFileKind(file('sheet.xlsx'))).toBe('xlsx')
    expect(detectFileKind(file('notes.md'))).toBe('md')
    expect(detectFileKind(file('page.html'))).toBe('html')
    expect(detectFileKind(file('data.csv'))).toBe('csv')
    expect(detectFileKind(file('config.json'))).toBe('json')
    expect(detectFileKind(file('motion.lottie', 'application/zip'))).toBe('lottie')
    expect(detectFileKind(file('readme.txt'))).toBe('txt')
  })

  it('keeps unsupported formats explicit', () => {
    expect(detectFileKind(file('slides.pptx'))).toBe('unknown')
    expect(detectFileKind(file('brief.pdf', 'application/pdf'))).toBe('pdf')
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
})

function file(name: string, type = ''): File {
  return new File(['sample'], name, { type })
}
