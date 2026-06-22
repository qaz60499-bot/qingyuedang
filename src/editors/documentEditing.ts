import MarkdownIt from 'markdown-it'
import type { AppSettings, ParsedDocument } from '../app/types'
import { getLottieMetadata } from '../parsers/lottie'
import { sanitizeImportedHtml } from '../security/sanitize'
import { escapeHtml } from '../utils/search'

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
})

export function updateSourceDocument(
  document: ParsedDocument,
  value: string,
  settings: AppSettings,
): ParsedDocument {
  const next: ParsedDocument = {
    ...document,
    editableText: value,
    rawText: value,
    textContent: value,
  }

  if (document.kind === 'md') {
    const rendered = md.render(value)
    const sanitized = sanitizeImportedHtml(rendered, settings)
    next.safeHtml = sanitized.html
    next.textContent = stripHtml(sanitized.html)
    next.warnings = mergeWarnings(document.warnings, sanitized.warnings)
  }

  if (document.kind === 'html') {
    const sanitized = sanitizeImportedHtml(value, settings)
    next.safeHtml = sanitized.html
    next.textContent = stripHtml(sanitized.html)
    next.warnings = mergeWarnings(
      document.warnings,
      ['HTML 预览使用 sandbox，脚本、表单和外部资源默认被阻止。', ...sanitized.warnings],
    )
  }

  if (document.kind === 'json' || document.kind === 'lottie') {
    try {
      const parsed = JSON.parse(value) as unknown
      const jsonAnimation = getLottieMetadata(parsed)
      next.jsonValue = parsed
      next.jsonAnimation = jsonAnimation
      next.jsonError = document.kind === 'lottie' && !jsonAnimation
        ? 'JSON 结构有效，但缺少 Lottie 动画所需字段。'
        : undefined
      next.textContent = JSON.stringify(parsed, null, 2)
    } catch (error) {
      next.jsonValue = undefined
      next.jsonAnimation = undefined
      next.jsonError = error instanceof Error ? error.message : 'JSON 结构无效'
      next.textContent = value
    }
  }

  if (document.kind === 'docx') {
    next.safeHtml = textToHtml(value)
  }

  return next
}

function textToHtml(value: string): string {
  return value
    .split(/\n{2,}|\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('')
}

function stripHtml(html: string): string {
  return new DOMParser().parseFromString(html, 'text/html').body.textContent ?? ''
}

function mergeWarnings(current: string[], next: string[]): string[] {
  return Array.from(new Set([...current, ...next]))
}
