export interface LottieMetadata {
  type: 'lottie'
  name: string
  width: number
  height: number
  frameRate: number
  inPoint: number
  outPoint: number
}

export function getLottieMetadata(value: unknown): LottieMetadata | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return undefined
  }

  const record = value as Record<string, unknown>
  const hasVersion = typeof record.v === 'string'
  const hasFrameRate = typeof record.fr === 'number'
  const hasBounds = typeof record.w === 'number' && typeof record.h === 'number'
  const hasTimeline = typeof record.ip === 'number' && typeof record.op === 'number'
  const hasLayers = Array.isArray(record.layers)

  if (!hasVersion || !hasFrameRate || !hasBounds || !hasTimeline || !hasLayers) {
    return undefined
  }

  return {
    type: 'lottie',
    name: typeof record.nm === 'string' && record.nm.trim() ? record.nm : 'Lottie animation',
    width: Number(record.w),
    height: Number(record.h),
    frameRate: Number(record.fr),
    inPoint: Number(record.ip),
    outPoint: Number(record.op),
  }
}
