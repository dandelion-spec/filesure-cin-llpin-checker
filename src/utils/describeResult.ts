// Turns a result object into what the table, cards and details show.
// It never decides whether a number is valid. That is the engine's job.
import type { CheckResult, Fact, Summary } from '../engine/types'
import { formatCount, plural } from './format'

export interface FactColumn {
  label: string
  fact: Fact
  /** How many table columns this answer covers. */
  span: number
}

/**
 * The five answers in table order. Neighbours that say the same thing, such
 * as "Not contained in an LLPIN" for state and year, share one wide cell.
 * In a CIN that was split into parts, each unknown answer keeps its own cell.
 */
export function factColumns({ facts, parts }: CheckResult): FactColumn[] {
  const columns: FactColumn[] = []
  for (const [label, fact] of [
    ['Entity', facts.entity],
    ['Listing', facts.listing],
    ['State', facts.state],
    ['Year', facts.year],
    ['Company type', facts.companyType],
  ] as const) {
    const previous = columns.at(-1)
    const canShare = fact.status !== 'unreadable' || parts.length === 0
    if (previous && canShare && previous.fact.text === fact.text) {
      previous.span += 1
      previous.label += `, ${label.toLowerCase()}`
    } else {
      columns.push({ label, fact, span: 1 })
    }
  }
  return columns
}

/** Short enough for a narrow column. The error message explains the rest. */
export const factText = (fact: Fact) => (fact.status === 'unreadable' ? 'Not known' : fact.text)

/** The number after cleaning. A valid LLPIN gets its hyphen: AAA-1234. */
export const cleanedText = (result: CheckResult) => (result.valid ? result.display : result.cleaned)

/** One sentence, for screen readers and for the copied text. */
export function summaryText({ checked, valid, invalid, duplicates, notChecked }: Summary): string {
  const text = `${formatCount(checked)} checked, ${formatCount(valid)} valid, ${formatCount(invalid)} invalid, ${plural(duplicates, 'duplicate')}`
  return notChecked > 0 ? `${text}. ${plural(notChecked, 'line')} not checked.` : text
}

export interface ChecklistItem {
  label: string
  outcome: 'passed' | 'failed' | 'skipped'
  text: string
}

/** The short "What we checked" list. It always ends with the MCA line. */
export function checklist({ kind, valid, errors }: CheckResult): ChecklistItem[] {
  const item = (label: string, outcome: ChecklistItem['outcome'], text: string) => ({ label, outcome, text })
  const mca = item('MCA record', 'skipped', 'not checked')
  if (kind === 'unknown') return [item('Looks like a CIN or an LLPIN', 'failed', 'no'), mca]

  const needed = kind === 'cin' ? '21 characters' : '7 characters'
  const characters = kind === 'cin' ? 'Characters and codes in each part' : 'Three letters, then four digits'
  if (errors.some((e) => e.code === 'WRONG_LENGTH')) {
    return [
      item(`Length of ${needed}`, 'failed', 'wrong'),
      item(characters, 'skipped', 'not checked, because the length is wrong'),
      mca,
    ]
  }
  return [
    item(`Length of ${needed}`, 'passed', 'correct'),
    item(characters, valid ? 'passed' : 'failed', valid ? 'correct' : 'problem found'),
    mca,
  ]
}
