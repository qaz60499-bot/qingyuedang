import type { ParsedDocument } from '../app/types'
import { sanitizeImportedHtml } from '../security/sanitize'
import { createBaseDocument, readFileText, type ParseContext } from './index'

export async function parseHtml(file: File, context: ParseContext): Promise<ParsedDocument> {
  const text = await readFileText(file)
  context.report('parse', '清理 HTML 并生成沙盒预览')
  const sanitized = sanitizeImportedHtml(text, context.settings)

  return createBaseDocument(context, {
    title: file.name,
    viewMode: 'preview',
    textContent: new DOMParser().parseFromString(sanitized.html, 'text/html').body.textContent ?? '',
    rawText: text,
    editableText: text,
    safeHtml: sanitized.html,
    warnings: ['HTML 预览使用 sandbox，脚本、表单和外部资源默认被阻止。', ...sanitized.warnings],
  })
}
