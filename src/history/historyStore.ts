// Recent checks, kept in this browser's local storage. Nothing is sent to a
// server. Only the text and the counts are saved. When a check is opened again
// the engine reads the text again, so there is one set of rules.
import type { CheckReport } from '../engine/types'

export interface Counts {
  checked: number
  valid: number
  invalid: number
  duplicates: number
  cin: number
  llpin: number
  unknown: number
}

export interface SavedCheck {
  id: string
  /** Milliseconds since 1970, as Date.now() gives it. */
  savedAt: number
  text: string
  counts: Counts
}

/** What happened to a check: saved, too long to save, or kept until the page closes. */
export type SaveOutcome = 'saved' | 'too-long' | 'not-stored'

export const HISTORY_KEY = 'cin-llpin-checker:history:v1'
export const MAX_SAVED = 50
/** A full list of 2,000 CINs has 44,000 characters. A browser allows about 5 million in total. */
export const MAX_SAVED_CHARS = 200_000

const COUNT_KEYS = ['checked', 'valid', 'invalid', 'duplicates', 'cin', 'llpin', 'unknown'] as const

export function countResults({ results, summary }: CheckReport): Counts {
  const ofKind = (kind: string) => results.filter((result) => result.kind === kind).length
  const { checked, valid, invalid, duplicates } = summary
  return { checked, valid, invalid, duplicates, cin: ofKind('cin'), llpin: ofKind('llpin'), unknown: ofKind('unknown') }
}

function isSavedCheck(value: unknown): value is SavedCheck {
  if (typeof value !== 'object' || value === null) return false
  const { id, savedAt, text, counts } = value as Partial<SavedCheck>
  return (
    typeof id === 'string' &&
    typeof savedAt === 'number' &&
    Number.isFinite(new Date(savedAt).getTime()) &&
    typeof text === 'string' &&
    typeof counts === 'object' &&
    counts !== null &&
    COUNT_KEYS.every((key) => Number.isInteger(counts[key]) && counts[key] >= 0)
  )
}

/** Reads the saved text. Damaged entries are skipped, so they cannot break the page. */
export function parseHistory(json: string | null): SavedCheck[] {
  try {
    const data: unknown = JSON.parse(json ?? '[]')
    return Array.isArray(data) ? data.filter(isSavedCheck).slice(0, MAX_SAVED) : []
  } catch {
    return []
  }
}

type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem'>

/** Some browsers throw as soon as local storage is mentioned, for example when cookies are off. */
function browserStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

/** Newest first. Works without storage too, but then only until the page closes. */
export function createHistory(storage: Storage | null = browserStorage()) {
  let checks: SavedCheck[] = read()
  let isStored = storage !== null
  const listeners = new Set<() => void>()

  function read(): SavedCheck[] {
    try {
      return parseHistory(storage?.getItem(HISTORY_KEY) ?? null)
    } catch {
      return []
    }
  }

  function write(next: SavedCheck[]): boolean {
    try {
      if (!storage) return false
      if (next.length === 0) storage.removeItem(HISTORY_KEY)
      else storage.setItem(HISTORY_KEY, JSON.stringify(next))
      return true
    } catch {
      return false
    }
  }

  function update(next: SavedCheck[]) {
    checks = next
    isStored = write(next)
    listeners.forEach((listener) => listener())
  }

  return {
    getChecks: () => checks,
    /** False when the browser refuses to save. */
    getIsStored: () => isStored,

    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },

    /** Reads again, after another tab changed the history. */
    refresh() {
      checks = read()
      listeners.forEach((listener) => listener())
    },

    /** Saves a check. Checking the newest list again only updates its time. */
    add(text: string, report: CheckReport, savedAt: number): SaveOutcome {
      if (text.length > MAX_SAVED_CHARS) return 'too-long'
      const others = checks[0]?.text === text ? checks.slice(1) : checks
      const check = { id: `${savedAt}-${Math.random().toString(36).slice(2, 8)}`, savedAt, text, counts: countResults(report) }
      update([check, ...others].slice(0, MAX_SAVED))
      return isStored ? 'saved' : 'not-stored'
    },

    remove(id: string) {
      update(checks.filter((check) => check.id !== id))
    },

    clear() {
      update([])
    },
  }
}

export type History = ReturnType<typeof createHistory>
