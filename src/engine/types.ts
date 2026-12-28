/** What a line turned out to be. */
export type IdentifierKind = 'cin' | 'llpin' | 'unknown'

export type ErrorCode =
  | 'UNKNOWN_IDENTIFIER'
  | 'LINE_TOO_LONG'
  | 'WRONG_LENGTH'
  | 'BAD_LISTING'
  | 'BAD_INDUSTRY'
  | 'BAD_STATE'
  | 'BAD_YEAR'
  | 'BAD_COMPANY_TYPE'
  | 'BAD_REGISTRATION'
  | 'BAD_LLPIN_DIGIT'

/** One thing that is wrong. Positions count from 1, after cleaning. */
export interface CheckError {
  code: ErrorCode
  message: string
  positions?: number[]
}

/**
 * One answer the user came for, such as the state.
 * "faulty" means we can read it but it cannot be right, such as a future year.
 * "unreadable" means the number is faulty here, so we do not guess.
 */
export type Fact =
  | { status: 'known'; text: string }
  | { status: 'unconfirmed'; text: string }
  | { status: 'faulty'; text: string }
  | { status: 'not-contained'; text: string }
  | { status: 'not-applicable'; text: string }
  | { status: 'unreadable'; text: string }

export interface Facts {
  entity: Fact
  listing: Fact
  state: Fact
  year: Fact
  companyType: Fact
}

export type CinPartKey =
  | 'listing'
  | 'industry'
  | 'state'
  | 'year'
  | 'companyType'
  | 'registration'

/** One of the six labelled pieces of a CIN. */
export interface CinPart {
  key: CinPartKey
  label: string
  start: number
  end: number
  text: string
  valid: boolean
  meaning: string
}

/** What a CIN or LLPIN checker works out from the cleaned text. */
export interface Check {
  errors: CheckError[]
  notes: string[]
  facts: Facts
  /** Empty for an LLPIN, and for a CIN of the wrong length. */
  parts: CinPart[]
}

/** The one result object that the table, the details and the CSV all read. */
export interface CheckResult extends Check {
  lineNumber: number
  original: string
  cleaned: string
  /** The number as it should be shown, for example AAA-1234. */
  display: string
  kind: IdentifierKind
  valid: boolean
  /** What we tidied before checking, in words. */
  changes: string[]
  /** Line number of the first copy, or null. */
  duplicateOf: number | null
}

export interface Summary {
  checked: number
  valid: number
  invalid: number
  duplicates: number
  /** Non-blank lines beyond the limit. */
  notChecked: number
}

export interface CheckReport {
  results: CheckResult[]
  summary: Summary
}
