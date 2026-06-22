import Dexie, { type Table } from 'dexie'
import { DEFAULT_SETTINGS } from '../app/constants'
import type { AppSettings, DraftRecord, ParsedDocument, RecentRecord } from '../app/types'

interface SettingRecord {
  key: string
  value: AppSettings
}

class LightDocDatabase extends Dexie {
  recents!: Table<RecentRecord, string>
  drafts!: Table<DraftRecord, string>
  settings!: Table<SettingRecord, string>

  constructor() {
    super('qingyuedang-local-db')
    this.version(1).stores({
      recents: 'id, kind, openedAt, name, favorite',
      drafts: 'id, kind, updatedAt, name',
      settings: 'key',
    })
  }
}

export const db = new LightDocDatabase()

export async function listRecents(): Promise<RecentRecord[]> {
  return db.recents.orderBy('openedAt').reverse().limit(20).toArray()
}

export async function saveRecent(document: ParsedDocument): Promise<void> {
  const record: RecentRecord = {
    id: document.id,
    name: document.meta.name,
    kind: document.kind,
    size: document.meta.size,
    mime: document.meta.mime,
    fingerprint: document.meta.fingerprint,
    openedAt: Date.now(),
    draftUpdatedAt: document.meta.draftUpdatedAt,
    favorite: document.meta.favorite,
    warnings: document.warnings,
  }

  await db.recents.put(JSON.parse(JSON.stringify(record)) as RecentRecord)
}

export async function saveDraft(document: ParsedDocument): Promise<void> {
  const updatedAt = Date.now()
  const plainDocument = JSON.parse(JSON.stringify({
    ...document,
    meta: {
      ...document.meta,
      draftUpdatedAt: updatedAt,
    },
  })) as ParsedDocument

  await db.drafts.put({
    id: document.id,
    kind: document.kind,
    name: document.meta.name,
    updatedAt,
    document: plainDocument,
  })

  await db.recents.update(document.id, { draftUpdatedAt: updatedAt })
}

export async function getDraft(id: string): Promise<DraftRecord | undefined> {
  return db.drafts.get(id)
}

export async function removeLocalRecord(id: string): Promise<void> {
  await db.transaction('rw', db.recents, db.drafts, async () => {
    await db.recents.delete(id)
    await db.drafts.delete(id)
  })
}

export async function clearLocalData(): Promise<void> {
  await db.transaction('rw', db.recents, db.drafts, async () => {
    await db.recents.clear()
    await db.drafts.clear()
  })
}

export async function loadSettings(): Promise<AppSettings> {
  const record = await db.settings.get('app')
  return record?.value ?? DEFAULT_SETTINGS
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const value = JSON.parse(JSON.stringify(settings)) as AppSettings
  await db.settings.put({ key: 'app', value })
}
