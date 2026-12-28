// Adds up the saved checks for the charts. It only counts what is really in the
// history, so deleting a check also takes it out of the charts.
import type { SavedCheck } from './historyStore'

export interface Day {
  /** The start of the day, in the user's own time zone. */
  date: Date
  /** How many identifiers were checked on that day. */
  checked: number
}

export interface Analytics {
  checks: number
  checked: number
  valid: number
  invalid: number
  cin: number
  llpin: number
  unknown: number
  /** The last seven days, oldest first. */
  days: Day[]
}

export const DAYS_SHOWN = 7

const dayStart = (date: Date, offset = 0) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset)

export function analyse(history: SavedCheck[], now: Date): Analytics {
  const sum = (key: 'checked' | 'valid' | 'invalid' | 'cin' | 'llpin' | 'unknown') =>
    history.reduce((total, { counts }) => total + counts[key], 0)

  const days = Array.from({ length: DAYS_SHOWN }, (_, i) => {
    const start = dayStart(now, i - DAYS_SHOWN + 1)
    const checked = history
      .filter(({ savedAt }) => dayStart(new Date(savedAt)).getTime() === start.getTime())
      .reduce((total, { counts }) => total + counts.checked, 0)
    return { date: start, checked }
  })

  return {
    checks: history.length,
    checked: sum('checked'),
    valid: sum('valid'),
    invalid: sum('invalid'),
    cin: sum('cin'),
    llpin: sum('llpin'),
    unknown: sum('unknown'),
    days,
  }
}

/** A share in whole percent. Never 0% for something that is there, or 100% when something is missing. */
export function percent(part: number, total: number): string {
  if (total === 0 || part === 0) return '0%'
  if (part === total) return '100%'
  return `${Math.min(99, Math.max(1, Math.round((part / total) * 100)))}%`
}
