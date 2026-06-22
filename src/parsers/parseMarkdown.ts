import MarkdownIt from 'markdown-it'
import type { ParsedDocument } from '../app/types'
import { sanitizeImportedHtml } from '../security/sanitize'
import { createBaseDocument, readFileText, type ParseContext } from './index'

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
})

export async function parseMarkdown(file: File, context: ParseContext): Promise<ParsedDocument> {
  const text = await readFileText(file)
  context.report('parse', '渲染 Markdown')
  const rendered = md.render(text)
  const sanitized = sanitizeImportedHtml(rendered, context.settings)

  return createBaseDocument(context, {
    title: file.name,
    viewMode: 'preview',
    textContent: stripHtml(sanitized.html),
    rawText: text,
    editableText: text,
    safeHtml: sanitized.html,
    warnings: sanitized.warnings,
  })
}

function stripHtml(html: string): string {
  return new DOMParser().parseFromString(html, 'text/html').body.textContent ?? ''
}
