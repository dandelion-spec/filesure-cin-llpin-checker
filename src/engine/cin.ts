import { COMPANY_TYPES } from '../data/companyTypes'
import { STATE_CODES } from '../data/stateCodes'
import { describe, explainWrong, isDigit, isLetter, toCharacters, wrongPositions } from './characters'
import { faulty, known, unconfirmed, unreadable } from './facts'
import type { Check, CheckError, CinPart, CinPartKey, ErrorCode, Fact } from './types'

export const CIN_LENGTH = 21

const LISTINGS: Readonly<Record<string, string>> = { L: 'Listed', U: 'Unlisted' }

/** What one part of the CIN turned out to say. */
interface Reading {
  fact: Fact
  /** Text for the breakdown, when it should say more than the fact. */
  meaning?: string
  error?: CheckError
}

function fail(code: ErrorCode, message: string, positions: number[]): Reading {
  return { fact: unreadable, error: { code, message, positions } }
}

/** Looks a code up without being fooled by built-in names like "constructor". */
function lookUp<T>(table: Readonly<Record<string, T>>, code: string): T | undefined {
  return Object.hasOwn(table, code) ? table[code] : undefined
}

function readListing(text: string): Reading {
  const listing = lookUp(LISTINGS, text)
  if (listing) return { fact: known(listing) }
  return fail('BAD_LISTING', `Position 1 must be L (listed) or U (unlisted), but it is ${describe(text)}.`, [1])
}

function readIndustry(text: string): Reading {
  const wrong = wrongPositions(text, 2, 'digit')
  if (wrong.length > 0) return fail('BAD_INDUSTRY', explainWrong(text, 2, 'digit', 'industry code'), wrong)
  // The CIN does not say which edition of the industry list was used, so a
  // name could be wrong. We show the digits only.
  return { fact: known(text), meaning: `Industry code ${text}` }
}

function readState(text: string): Reading {
  const wrong = wrongPositions(text, 7, 'letter')
  if (wrong.length > 0) return fail('BAD_STATE', explainWrong(text, 7, 'letter', 'state code'), wrong)
  const state = lookUp(STATE_CODES, text)
  if (state) return { fact: known(state) }
  return fail('BAD_STATE', `${text} is not a state code we recognise (positions 7 and 8).`, [7, 8])
}

function readYear(text: string, currentYear: number): Reading {
  const wrong = wrongPositions(text, 9, 'digit')
  if (wrong.length > 0) return fail('BAD_YEAR', explainWrong(text, 9, 'digit', 'year'), wrong)
  if (Number(text) > currentYear) {
    // The year is readable, so show it next to the error instead of hiding it.
    return {
      ...fail('BAD_YEAR', `The year ${text} is in the future (positions 9 to 12).`, [9, 10, 11, 12]),
      fact: faulty(text),
    }
  }
  return { fact: known(text) }
}

function readCompanyType(text: string): Reading {
  const wrong = wrongPositions(text, 13, 'letter')
  if (wrong.length > 0) {
    return fail('BAD_COMPANY_TYPE', explainWrong(text, 13, 'letter', 'company type'), wrong)
  }
  const type = lookUp(COMPANY_TYPES, text)
  if (type) return { fact: type.confirmed ? known(type.name) : unconfirmed(type.name) }
  return fail(
    'BAD_COMPANY_TYPE',
    `${text} is not a company type code we recognise (positions 13 to 15).`,
    [13, 14, 15],
  )
}

function readRegistration(text: string): Reading {
  const wrong = wrongPositions(text, 16, 'digit')
  if (wrong.length > 0) {
    return fail('BAD_REGISTRATION', explainWrong(text, 16, 'digit', 'registration number'), wrong)
  }
  return { fact: known(text), meaning: `Registration number ${text}` }
}

const LAYOUT: { key: CinPartKey; label: string; start: number; end: number }[] = [
  { key: 'listing', label: 'Listing', start: 1, end: 1 },
  { key: 'industry', label: 'Industry code', start: 2, end: 6 },
  { key: 'state', label: 'State', start: 7, end: 8 },
  { key: 'year', label: 'Year', start: 9, end: 12 },
  { key: 'companyType', label: 'Company type', start: 13, end: 15 },
  { key: 'registration', label: 'Registration number', start: 16, end: 21 },
]

/** Unusual combinations. They never make a CIN invalid. */
function findNotes(texts: Record<CinPartKey, string>, readings: Record<CinPartKey, Reading>): string[] {
  const notes: string[] = []
  const note = (reason: string) => notes.push(`Unusual, please double-check: ${reason}`)
  const yearIsReadable = !readings.year.error
  const year = Number(texts.year)

  if (texts.listing === 'L' && texts.companyType === 'PTC') {
    note('the number says listed (L) and also private limited (PTC).')
  }
  if (texts.companyType === 'OPC' && yearIsReadable && year < 2013) {
    note('one person companies (OPC) began with the Companies Act, 2013, but the year is earlier.')
  }
  if (yearIsReadable && year < 1850) note(`the year ${texts.year} is before 1850.`)
  return notes
}

function wrongLength(cleaned: string, length: number): Check {
  const strange = [...new Set(toCharacters(cleaned).filter((c) => !isDigit(c) && !isLetter(c)))]
  const extra =
    strange.length > 0
      ? ` A CIN has only letters and digits, but this contains ${strange.slice(0, 3).map((c) => `"${c}"`).join(' ')}.`
      : ''
  const count = length === 1 ? '1 character' : `${length} characters`
  return {
    errors: [{ code: 'WRONG_LENGTH', message: `This has ${count}. A CIN needs exactly ${CIN_LENGTH}.${extra}` }],
    notes: [],
    facts: {
      entity: known('Company'),
      listing: unreadable,
      state: unreadable,
      year: unreadable,
      companyType: unreadable,
    },
    parts: [],
  }
}

/** Checks a cleaned CIN and decodes the parts that are correct. */
export function checkCin(cleaned: string, currentYear: number): Check {
  const chars = toCharacters(cleaned)
  // With a wrong length the parts may have shifted, so we decode none of them.
  if (chars.length !== CIN_LENGTH) return wrongLength(cleaned, chars.length)

  const texts = Object.fromEntries(
    LAYOUT.map(({ key, start, end }) => [key, chars.slice(start - 1, end).join('')]),
  ) as Record<CinPartKey, string>

  const readings: Record<CinPartKey, Reading> = {
    listing: readListing(texts.listing),
    industry: readIndustry(texts.industry),
    state: readState(texts.state),
    year: readYear(texts.year, currentYear),
    companyType: readCompanyType(texts.companyType),
    registration: readRegistration(texts.registration),
  }

  const parts: CinPart[] = LAYOUT.map((slot) => {
    const { fact, meaning, error } = readings[slot.key]
    return { ...slot, text: texts[slot.key], valid: !error, meaning: meaning ?? fact.text }
  })

  return {
    errors: LAYOUT.flatMap(({ key }) => readings[key].error ?? []),
    notes: findNotes(texts, readings),
    facts: {
      entity: known('Company'),
      listing: readings.listing.fact,
      state: readings.state.fact,
      year: readings.year.fact,
      companyType: readings.companyType.fact,
    },
    parts,
  }
}
