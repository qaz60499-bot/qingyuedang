import type { Ref } from 'vue'
import type { ParsedDocument } from '../app/types'

interface DraftAutosaveOptions {
  document: Ref<ParsedDocument | null>
  saveDocument: (document: ParsedDocument) => Promise<number>
  onSaved: (document: ParsedDocument, updatedAt: number) => void
  onError: (error: unknown) => void
}

type IdleDeadlineLike = { didTimeout: boolean; timeRemaining: () => number }

export function useDraftAutosave(options: DraftAutosaveOptions) {
  let timer: number | undefined
  let idleId: number | undefined
  let pending = false
  let saving = false

  async function runSave() {
    if (!pending || saving) {
      return
    }

    const document = options.document.value
    if (!document || document.kind === 'pdf') {
      pending = false
      return
    }

    pending = false
    saving = true
    try {
      const updatedAt = await options.saveDocument(document)
      options.onSaved(document, updatedAt)
    } catch (error) {
      pending = true
      options.onError(error)
    } finally {
      saving = false
    }
  }

  function schedule(delay = 1500) {
    const document = options.document.value
    if (!document || document.kind === 'pdf') {
      return
    }

    pending = true
    window.clearTimeout(timer)
    if (idleId !== undefined) {
      cancelIdle(idleId)
      idleId = undefined
    }

    timer = window.setTimeout(() => {
      idleId = requestIdle(() => {
        idleId = undefined
        void runSave()
      }, delay)
    }, delay)
  }

  async function flush() {
    window.clearTimeout(timer)
    timer = undefined
    if (idleId !== undefined) {
      cancelIdle(idleId)
      idleId = undefined
    }
    await runSave()
  }

  function reset() {
    window.clearTimeout(timer)
    timer = undefined
    if (idleId !== undefined) {
      cancelIdle(idleId)
      idleId = undefined
    }
    pending = false
    saving = false
  }

  return {
    isDirty: () => pending || saving,
    markDirty: schedule,
    flush,
    reset,
  }
}

function requestIdle(callback: (deadline: IdleDeadlineLike) => void, timeout: number): number {
  const request = window.requestIdleCallback
  if (request) {
    return request(callback, { timeout })
  }

  return window.setTimeout(() => callback({ didTimeout: true, timeRemaining: () => 0 }), 0)
}

function cancelIdle(id: number) {
  const cancel = window.cancelIdleCallback
  if (cancel) {
    cancel(id)
    return
  }

  window.clearTimeout(id)
}
