import { FILE_LIMITS } from '../app/constants'
import type { ParsedDocument } from '../app/types'
import { createBaseDocument, readFileText, type ParseContext } from './index'
import { getLottieMetadata } from './lottie'

export async function parseJson(file: File, context: ParseContext): Promise<ParsedDocument> {
  const text = await readFileText(file)
  context.report('parse', '解析 JSON 结构')

  try {
    const value = JSON.parse(text) as unknown
    const formatted = JSON.stringify(value, null, 2)
    const nodeCount = countNodes(value)
    const jsonAnimation = getLottieMetadata(value)
    const warnings = nodeCount > FILE_LIMITS.maxJsonTreeNodes
      ? [`JSON 节点超过 ${FILE_LIMITS.maxJsonTreeNodes} 个，树状视图会限制默认展开。`]
      : []

    return createBaseDocument(context, {
      title: file.name,
      viewMode: jsonAnimation ? 'animation' : 'tree',
      textContent: formatted,
      rawText: formatted,
      editableText: formatted,
      jsonValue: value,
      jsonAnimation,
      warnings,
    })
  } catch (error) {
    return createBaseDocument(context, {
      title: file.name,
      viewMode: 'source',
      textContent: text,
      rawText: text,
      editableText: text,
      jsonError: error instanceof Error ? error.message : 'JSON 解析失败',
      warnings: ['JSON 结构无效，可作为 TXT 源码继续查看或修正后导出。'],
    })
  }
}

function countNodes(value: unknown): number {
  if (value === null || typeof value !== 'object') {
    return 1
  }

  if (Array.isArray(value)) {
    return 1 + value.reduce<number>((sum, item) => sum + countNodes(item), 0)
  }

  return 1 + Object.values(value as Record<string, unknown>).reduce<number>(
    (sum, item) => sum + countNodes(item),
    0,
  )
}
