import type { ParsedDocument } from '../app/types'
import { createBaseDocument, readFileText, type ParseContext } from './index'

export async function parseText(file: File, context: ParseContext): Promise<ParsedDocument> {
  const text = await readFileText(file)
  context.report('render', '生成纯文本阅读视图')

  return createBaseDocument(context, {
    title: file.name,
    viewMode: 'text',
    textContent: text,
    rawText: text,
    editableText: text,
    warnings: [],
  })
}
