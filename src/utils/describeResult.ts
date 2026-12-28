// Turns a result object into what the table, cards and details show.
// It never decides whether a number is valid. That is the engine's job.
import type { CheckResult, Fact } from '../engine/types'

export interface FactColumn {
  label: string
  fact: Fact
  /** How many table columns this answer covers. */
  span: number
}

/**
 * The five answers in table order. Neighbours that say the same thing, such
 * as "Not contained in an LLPIN" for state and year, share one wide cell.
 */
export function factColumns({ facts }: CheckResult): FactColumn[] {
  const columns: FactColumn[] = []
  for (const [label, fact] of [
    ['Company or LLP', facts.entity],
    ['Listing', facts.listing],
    ['State', facts.state],
    ['Year', facts.year],
    ['Company type', facts.companyType],
  ] as const) {
    const previous = columns.at(-1)
    if (previous && previous.fact.text === fact.text) {
      previous.span += 1
      previous.label += `, ${label.toLowerCase()}`
    } else {
      columns.push({ label, fact, span: 1 })
    }
  }
  return columns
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
