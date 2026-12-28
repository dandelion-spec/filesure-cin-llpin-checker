// Tricky input beyond the build prompt's table.
import { describe, expect, it } from 'vitest'
import { COMPANY_TYPES } from '../src/data/companyTypes'
import { STATE_CODES } from '../src/data/stateCodes'
import { checkIdentifiers } from '../src/engine/checkIdentifiers'

const YEAR = 2026
const check = (line: string) => checkIdentifiers(line, YEAR).results[0]!

describe('code lists', () => {
  it('accepts every listed state and office code', () => {
    // 41 state codes (37 places, 4 of them with two codes) plus 7 Registrar office codes.
    expect(Object.keys(STATE_CODES)).toHaveLength(48)
    for (const code of Object.keys(STATE_CODES)) {
      expect(check(`L17110${code}1973PLC019786`).valid, code).toBe(true)
    }
  })
  it('accepts every listed company type', () => {
    expect(Object.keys(COMPANY_TYPES)).toHaveLength(12)
    for (const code of Object.keys(COMPANY_TYPES)) {
      expect(check(`U17110MH2015${code}019786`).valid, code).toBe(true)
    }
  })
  it('is not fooled by names every JavaScript object has', () => {
    expect(Object.hasOwn(STATE_CODES, 'constructor')).toBe(false)
    expect(check('constructor').kind).toBe('unknown')
  })
})

describe('cleaning', () => {
  it('removes inner spaces and hyphens and says so', () => {
    const r = check('L17110-MH-1973 PLC\u2013019786')
    expect(r.valid).toBe(true)
    expect(r.changes).toEqual(['Removed spaces or hyphens inside the number.'])
  })
  it('does not mention outer spaces', () => {
    expect(check('  L17110MH1973PLC019786\t').changes).toEqual([])
    expect(check(' AAA-1234 ').changes).toEqual([])
  })
  it('says when it added a hyphen or capitals', () => {
    expect(check('aaa1234').changes).toEqual([
      'Changed small letters to capitals.',
      'Added the hyphen.',
    ])
  })
  it('reads a long dash in an LLPIN and says so', () => {
    const r = check('AAA\u20131234')
    expect(r.display).toBe('AAA-1234')
    expect(r.changes).toEqual(['Tidied the spaces or hyphens.'])
  })
  it('removes invisible characters copied from PDFs', () => {
    expect(check('\ufeffL17110MH1973\u200bPLC019786').valid).toBe(true)
  })
  it('never turns foreign letters or digits into plain ones', () => {
    expect(check('L\u09677110MH1973PLC019786').valid).toBe(false) // Devanagari 1
    expect(check('L17110MH1973PLC01978\uff16').valid).toBe(false) // full-width 6
    expect(check('L17110M\u041d1973PLC019786').valid).toBe(false) // Cyrillic Н
  })
})

describe('choosing the type', () => {
  it.each([
    ['LAA-1234', 'llpin'],
    ['AAA-123', 'llpin'],
    ['AAA-12345', 'llpin'],
    ['L17110', 'cin'],
    ['u7', 'cin'],
    ['ABCDEFG', 'unknown'],
    ['AA-1234', 'unknown'],
    ['---', 'unknown'],
    ['@#$%^&', 'unknown'],
  ])('%s is %s', (line, kind) => expect(check(line).kind).toBe(kind))

  it('says how long a faulty LLPIN is', () => {
    expect(check('AAA-12345').errors[0]!.message).toContain('8 characters')
    expect(check('AAA-123').errors[0]!.message).toContain('6 characters')
  })
  it('does not treat separate dash-only lines as duplicates of blank text', () => {
    const { results } = checkIdentifiers('---\n--', YEAR)
    expect(results.map((r) => r.duplicateOf)).toEqual([null, null])
  })
})

describe('CIN details', () => {
  it('splits the number into six parts and marks the faulty one', () => {
    const { parts } = check('L17110XX1973PLC019786')
    expect(parts.map((p) => p.text)).toEqual(['L', '17110', 'XX', '1973', 'PLC', '019786'])
    expect(parts.filter((p) => !p.valid).map((p) => p.key)).toEqual(['state'])
    expect(parts.map((p) => [p.start, p.end])).toEqual([[1, 1], [2, 6], [7, 8], [9, 12], [13, 15], [16, 21]])
  })
  it('reports several wrong characters in one part together', () => {
    const r = check('LI7I10MH1973PLC019786')
    expect(r.errors).toHaveLength(1)
    expect(r.errors[0]!.positions).toEqual([2, 4])
  })
  it('explains a digit where a letter belongs', () => {
    const r = check('L171100R1973PLC019786')
    expect(r.errors[0]!.code).toBe('BAD_STATE')
    expect(r.errors[0]!.message).toContain('Position 7 is the digit 0')
    expect(r.errors[0]!.message).toContain('Did you mean O?')
  })
  it('names a stray comma that makes the CIN too long', () => {
    const r = check('L17110MH1973PLC019786,')
    expect(r.errors[0]!.message).toContain('22 characters')
    expect(r.errors[0]!.message).toContain('","')
  })
  it('counts an emoji as one character', () => {
    const r = check('L17110MH1973PLC01978😀')
    expect(r.errors[0]!.code).toBe('BAD_REGISTRATION')
    expect(r.errors[0]!.positions).toEqual([21])
  })
  it('accepts the current year and uses the year it is given', () => {
    expect(checkIdentifiers('U17110MH2027PTC019786', 2026).results[0]!.valid).toBe(false)
    expect(checkIdentifiers('U17110MH2027PTC019786', 2027).results[0]!.valid).toBe(true)
  })
})

describe('one faulty part does not hide the others', () => {
  it('shows a future year together with its error', () => {
    const r = check('L17110MH2073PLC019786')
    expect(r.valid).toBe(false)
    expect(r.errors.map((e) => e.code)).toEqual(['BAD_YEAR'])
    expect(r.facts.year).toEqual({ status: 'faulty', text: '2073' })
    expect(r.parts.find((p) => p.key === 'year')).toMatchObject({ text: '2073', valid: false })
    expect(r.facts.listing.text).toBe('Listed')
    expect(r.facts.state.text).toBe('Maharashtra')
    expect(r.facts.companyType.text).toBe('Public limited company')
  })
  it('still does not guess a year with a letter in it', () => {
    expect(check('L17110MH19X3PLC019786').facts.year.status).toBe('unreadable')
  })
  it.each([
    ['X17110MH1973PLC019786', 'listing'],
    ['L1711OMH1973PLC019786', null],
    ['L17110XX1973PLC019786', 'state'],
    ['L17110MH1973ABC019786', 'companyType'],
    ['L17110MH1973PLC01978X', null],
  ])('%s keeps every answer except %s', (line, faulty) => {
    const { facts } = check(line)
    const missing = Object.entries(facts).filter(([, f]) => f.status !== 'known').map(([key]) => key)
    expect(missing).toEqual(faulty ? [faulty] : [])
  })
})

describe('notes do not make a number invalid', () => {
  it.each([
    ['L17110MH1973PTC019786', 'private'],
    ['U17110MH2012OPC019786', '2013'],
    ['U17110MH1849PLC019786', '1850'],
  ])('%s', (line, word) => {
    const r = check(line)
    expect(r.valid).toBe(true)
    expect(r.notes).toHaveLength(1)
    expect(r.notes[0]).toContain('Unusual, please double-check')
    expect(r.notes[0]).toContain(word)
  })
  it('gives no note at the boundary years', () => {
    expect(check('U17110MH2013OPC019786').notes).toEqual([])
    expect(check('U17110MH1850PLC019786').notes).toEqual([])
  })
})

it('never claims a company is active, registered or verified', () => {
  const text = 'L17110MH1973PLC019786\nAAA-1234\nHELLO\nX17110XX2073ABC01978A\nL17110MH1973FLC019786'
  expect(JSON.stringify(checkIdentifiers(text, YEAR))).not.toMatch(/\b(active|registered|exists|verified)\b/i)
})

it('checks a full 2,000-line list in well under a second', () => {
  const text = Array.from({ length: 2000 }, () => 'X17110XX2073ABC01978A').join('\n')
  const start = performance.now()
  checkIdentifiers(text, YEAR)
  expect(performance.now() - start).toBeLessThan(1000)
})

describe('an LLPIN with a digit among its letters', () => {
  it('is invalid, and is not guessed to be an LLPIN', () => {
    const [result] = checkIdentifiers('AA0-1234', 2026).results
    expect(result?.valid).toBe(false)
    expect(result?.errors[0]?.message).toContain('does not look like a CIN or an LLPIN')
  })
})
