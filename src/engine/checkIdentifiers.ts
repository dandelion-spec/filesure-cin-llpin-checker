import { toCharacters } from './characters'
import { checkCin } from './cin'
import { detectType } from './detectType'
import { unreadable } from './facts'
import {
  cleanLine,
  describeChanges,
  displayText,
  findDuplicates,
  splitLines,
  type InputLine,
} from './inputProcessor'
import { checkLlpin } from './llpin'
import type { Check, CheckError, CheckReport, CheckResult, IdentifierKind } from './types'

/** Longer than any CIN with spaces in it. Beyond this we only say "too long". */
const MAX_LINE_LENGTH = 100

function failed(error: CheckError): Check {
  return {
    errors: [error],
    notes: [],
    facts: {
      entity: unreadable,
      listing: unreadable,
      state: unreadable,
      year: unreadable,
      companyType: unreadable,
    },
    parts: [],
  }
}

function checkLine(line: InputLine, currentYear: number): Omit<CheckResult, 'duplicateOf'> {
  const cleaned = cleanLine(line.original)
  const length = toCharacters(cleaned).length
  const tooLong = length > MAX_LINE_LENGTH
  const kind: IdentifierKind = tooLong ? 'unknown' : detectType(cleaned)

  let check: Check
  if (tooLong) {
    check = failed({
      code: 'LINE_TOO_LONG',
      message: `This line is too long: ${length.toLocaleString('en-US')} characters. Put one CIN or LLPIN on each line.`,
    })
  } else if (kind === 'cin') {
    check = checkCin(cleaned, currentYear)
  } else if (kind === 'llpin') {
    check = checkLlpin(cleaned)
  } else {
    check = failed({ code: 'UNKNOWN_IDENTIFIER', message: 'This does not look like a CIN or an LLPIN.' })
  }

  const display = displayText(line.original, cleaned, kind)
  return {
    ...line,
    ...check,
    cleaned,
    display,
    kind,
    valid: check.errors.length === 0,
    changes: describeChanges(line.original, display, kind),
  }
}

/**
 * The front door of the engine: text in, results out.
 * The current year is passed in so that tests give the same answer every year.
 */
export function checkIdentifiers(text: string, currentYear: number): CheckReport {
  const { lines, notChecked } = splitLines(text)
  const checked = lines.map((line) => checkLine(line, currentYear))
  const duplicates = findDuplicates(checked)
  const results = checked.map((result, i) => ({ ...result, duplicateOf: duplicates[i] ?? null }))

  const valid = results.filter((r) => r.valid).length
  return {
    results,
    summary: {
      checked: results.length,
      valid,
      invalid: results.length - valid,
      duplicates: results.filter((r) => r.duplicateOf !== null).length,
      notChecked,
    },
  }
}
