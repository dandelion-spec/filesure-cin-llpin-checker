// Turns the checked results into a CSV file: plain text, one row per number,
// with commas between the cells.
import type { CheckResult } from '../engine/types'
import { cleanedText, factText } from './describeResult'

/** A spreadsheet may run a cell that starts like this as a formula. */
const LOOKS_LIKE_FORMULA = /^\s*[=+\-@\uFF1D\uFF0B\uFF0D\uFF20\t\r]/

/** Excel would turn these into a date or a rounded number: SEP-2024, 001234. */
const LOOKS_LIKE_DATE = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[^a-z0-9]*\d+$/i
const LOOKS_LIKE_NUMBER = /^[\d\s.,:/-]*\d(e\d+)?$/i

/** Puts quotes around a cell when it contains something that would split it. */
const quote = (text: string) => (/[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text)

const cell = (text: string) => quote(LOOKS_LIKE_FORMULA.test(text) ? `'${text}` : text)

/** A cell with a CIN or LLPIN, which must stay exactly as it was typed. */
function identifierCell(text: string) {
  const trimmed = text.trim()
  const wouldChange = LOOKS_LIKE_DATE.test(trimmed) || LOOKS_LIKE_NUMBER.test(trimmed)
  return wouldChange && !LOOKS_LIKE_FORMULA.test(text) ? quote(`'${text}`) : cell(text)
}

const COLUMNS: [heading: string, read: (result: CheckResult) => string][] = [
  ['Line', (r) => String(r.lineNumber)],
  ['Original', (r) => identifierCell(r.original)],
  ['Cleaned', (r) => identifierCell(cleanedText(r))],
  ['Result', (r) => (r.valid ? 'Format valid' : 'Invalid format')],
  ['Problems', (r) => cell(r.errors.map((e) => e.message).join(' '))],
  ['Entity', (r) => cell(factText(r.facts.entity))],
  ['Listing', (r) => cell(factText(r.facts.listing))],
  ['State', (r) => cell(factText(r.facts.state))],
  ['Year', (r) => cell(factText(r.facts.year))],
  ['Company type', (r) => cell(factText(r.facts.companyType))],
  ['Notes', (r) => cell(r.notes.join(' '))],
  ['Same as line', (r) => (r.duplicateOf === null ? '' : String(r.duplicateOf))],
  ['MCA record', () => 'Not checked'],
]

/** Tells Excel that the file is UTF-8. Without it, Excel garbles Hindi or symbols. */
const BYTE_ORDER_MARK = '\uFEFF'

export function toCsv(results: CheckResult[]): string {
  const header = COLUMNS.map(([heading]) => heading).join(',')
  const rows = results.map((result) => COLUMNS.map(([, read]) => read(result)).join(','))
  return BYTE_ORDER_MARK + [header, ...rows].join('\r\n') + '\r\n'
}

/** For example cin-llpin-results-2026-12-28.csv, using the user's own date. */
export function csvFileName(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0')
  return `cin-llpin-results-${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}.csv`
}

/** Hands the file to the browser. Nothing is sent to a server. */
export function downloadCsv(results: CheckResult[]) {
  const url = URL.createObjectURL(new Blob([toCsv(results)], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = csvFileName(new Date())
  document.body.append(link)
  link.click()
  link.remove()
  // Some browsers read the file a moment after the click, so clean up later.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
