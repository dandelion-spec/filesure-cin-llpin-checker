import type { IdentifierKind } from './types'

export const MAX_LINES = 2000

export interface InputLine {
  lineNumber: number
  original: string
}

// \s covers normal spaces and tabs. The rest are invisible characters that
// often come along when text is copied from a PDF or a web page.
const SPACES = '\\s\\u200B-\\u200D\\u2060\\uFEFF'
// The ordinary hyphen, then long dashes and other look-alikes.
const HYPHENS = '\\-\\u00AD\\u2010-\\u2015\\u2212\\uFE58\\uFE63\\uFF0D'

const OUTER_SPACES = new RegExp(`^[${SPACES}]+|[${SPACES}]+$`, 'g')
const SEPARATORS = new RegExp(`[${SPACES}${HYPHENS}]`, 'g')
const LINE_BREAK = /\r\n|[\n\r\u2028\u2029]/

export const trimLine = (text: string) => text.replace(OUTER_SPACES, '')

/** Splits the box into lines, drops blank ones and applies the limit. */
export function splitLines(text: string): { lines: InputLine[]; notChecked: number } {
  const filled = text
    .split(LINE_BREAK)
    .map((original, i) => ({ lineNumber: i + 1, original }))
    .filter((line) => trimLine(line.original) !== '')
  return {
    lines: filled.slice(0, MAX_LINES),
    notChecked: Math.max(0, filled.length - MAX_LINES),
  }
}

// Only a to z. toUpperCase() would also change foreign letters, for example
// the Turkish dotless i into a plain I, which would hide a wrong character.
const toCapitals = (text: string) => text.replace(/[a-z]/g, (char) => char.toUpperCase())

/** Removes spaces and hyphens and changes to capitals. Fixes nothing else. */
export const cleanLine = (original: string) => toCapitals(original.replace(SEPARATORS, ''))

/** How to show the number: AAA-1234 for an LLPIN, no gaps for a CIN. */
export function displayText(original: string, cleaned: string, kind: IdentifierKind): string {
  if (kind === 'cin') return cleaned
  if (/^[A-Z]{3}[0-9]{4}$/.test(cleaned)) return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`
  return trimLine(original)
}

/** Says in words what cleaning did. Outer spaces are not worth a message. */
export function describeChanges(original: string, display: string, kind: IdentifierKind): string[] {
  if (kind === 'unknown') return []
  const typed = trimLine(original)
  const capitals = toCapitals(typed)
  const changes: string[] = []
  if (capitals !== typed) changes.push('Changed small letters to capitals.')

  const hadSeparators = capitals.replace(SEPARATORS, '') !== capitals
  if (kind === 'cin' && hadSeparators) {
    changes.push('Removed spaces or hyphens inside the number.')
  }
  if (kind === 'llpin' && capitals !== toCapitals(display)) {
    changes.push(hadSeparators ? 'Tidied the spaces or hyphens.' : 'Added the hyphen.')
  }
  return changes
}

/**
 * For each line, the line number of its first copy, or null.
 * Compares cleaned text, so aaa1234 and AAA-1234 are the same number.
 */
export function findDuplicates(lines: { lineNumber: number; cleaned: string }[]): (number | null)[] {
  const firstSeen = new Map<string, number>()
  return lines.map(({ lineNumber, cleaned }) => {
    if (cleaned === '') return null
    const first = firstSeen.get(cleaned)
    if (first === undefined) firstSeen.set(cleaned, lineNumber)
    return first ?? null
  })
}
