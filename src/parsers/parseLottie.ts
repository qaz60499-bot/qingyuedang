import JSZip from 'jszip'
import type { ParsedDocument } from '../app/types'
import { createBaseDocument, type ParseContext } from './index'
import { getLottieMetadata } from './lottie'

interface DotLottieManifest {
  animations?: Array<{
    id?: string
  }>
}

export async function parseLottie(file: File, context: ParseContext): Promise<ParsedDocument> {
  context.report('parse', '解析 Lottie 动画')

  const zip = await JSZip.loadAsync(await file.arrayBuffer())
  const manifest = await readManifest(zip)
  const animationPath = findAnimationPath(zip, manifest)

  if (!animationPath) {
    throw new Error('未在 .lottie 文件中找到动画 JSON。')
  }

  const source = await zip.file(animationPath)?.async('string')
  if (!source) {
    throw new Error('无法读取 .lottie 动画 JSON。')
  }

  const value = JSON.parse(source) as unknown
  const jsonAnimation = getLottieMetadata(value)

  if (!jsonAnimation) {
    throw new Error('该 .lottie 文件内的 JSON 不是有效的 Lottie 动画。')
  }

  const formatted = JSON.stringify(value, null, 2)
  const warnings = manifest ? [] : ['未找到 manifest.json，已使用包内第一个动画 JSON。']

  return createBaseDocument(context, {
    title: jsonAnimation.name || file.name,
    viewMode: 'animation',
    textContent: formatted,
    rawText: formatted,
    editableText: formatted,
    jsonValue: value,
    jsonAnimation,
    warnings,
  })
}

async function readManifest(zip: JSZip): Promise<DotLottieManifest | undefined> {
  const file = zip.file('manifest.json')
  if (!file) {
    return undefined
  }

  try {
    return JSON.parse(await file.async('string')) as DotLottieManifest
  } catch {
    return undefined
  }
}

function findAnimationPath(zip: JSZip, manifest?: DotLottieManifest): string | undefined {
  const manifestId = manifest?.animations?.find((animation) => animation.id)?.id
  const candidates = manifestId
    ? [`animations/${manifestId}.json`, `${manifestId}.json`]
    : []

  for (const candidate of candidates) {
    if (zip.file(candidate)) {
      return candidate
    }
  }

  return Object.keys(zip.files).find((path) => {
    const normalized = path.toLowerCase()
    return normalized.endsWith('.json') && normalized !== 'manifest.json' && !zip.files[path].dir
  })
}
