import mammoth from 'mammoth/mammoth.browser'
import type { ParsedDocument } from '../app/types'
import { sanitizeImportedHtml } from '../security/sanitize'
import { createBaseDocument, type ParseContext } from './index'

export async function parseDocx(file: File, context: ParseContext): Promise<ParsedDocument> {
  const buffer = await file.arrayBuffer()
  context.report('parse', '提取 Word 连续阅读内容')

  const htmlResult = await mammoth.convertToHtml(
    { arrayBuffer: buffer },
    {
      styleMap: [
        "p[style-name='Title'] => h1:fresh",
        "p[style-name='Heading 1'] => h1:fresh",
        "p[style-name='Heading 2'] => h2:fresh",
        "p[style-name='Heading 3'] => h3:fresh",
      ],
    },
  )
  const textResult = await mammoth.extractRawText({ arrayBuffer: buffer })
  const sanitized = sanitizeImportedHtml(htmlResult.value, context.settings)

  return createBaseDocument(context, {
    title: file.name,
    viewMode: 'document',
    textContent: textResult.value,
    rawText: textResult.value,
    editableText: textResult.value,
    safeHtml: sanitized.html,
    warnings: [
      'DOCX 会转为适合手机的连续阅读视图，复杂页眉页脚、浮动对象和版式可能被简化。',
      ...htmlResult.messages.map((message) => message.message),
      ...sanitized.warnings,
    ].filter(Boolean),
  })
}
