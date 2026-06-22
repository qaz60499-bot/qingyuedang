import type { ParsedDocument } from '../app/types'
import { createBaseDocument, type ParseContext } from './index'

export async function parsePdf(file: File, context: ParseContext): Promise<ParsedDocument> {
  context.report('parse', '准备 PDF 本地阅读')

  const pdfObjectUrl = URL.createObjectURL(file)

  return createBaseDocument(context, {
    title: file.name,
    viewMode: 'pdf',
    textContent: '',
    rawText: '',
    editableText: '',
    pdfObjectUrl,
    warnings: [
      'PDF 使用浏览器内置阅读器在本机打开。搜索、缩放和页码跳转能力取决于当前浏览器。',
    ],
  })
}
