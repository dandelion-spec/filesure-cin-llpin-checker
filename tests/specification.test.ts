// The test table from section 6 of the build prompt, row by row.
// Written before the engine.
import { describe, expect, it } from 'vitest'
import { checkIdentifiers } from '../src/engine/checkIdentifiers'

const YEAR = 2026

function check(line: string) {
  const { results } = checkIdentifiers(line, YEAR)
  expect(results).toHaveLength(1)
  return results[0]!
}
const codes = (line: string) => check(line).errors.map((e) => e.code)
const messages = (line: string) => check(line).errors.map((e) => e.message).join(' ')

describe('valid CINs', () => {
  it.each([
    ['L17110MH1973PLC019786', 'Listed', 'Maharashtra', '1973', 'Public limited company'],
    ['U78100UW2026PTC257434', 'Unlisted', 'Uttar Pradesh (Noida)', '2026', 'Private limited company'],
    ['U74109ME2026PTC477840', 'Unlisted', 'Maharashtra (Nagpur)', '2026', 'Private limited company'],
    ['U40102LH2009PTC003068', 'Unlisted', 'Ladakh', '2009', 'Private limited company'],
  ])('%s', (cin, listing, state, year, type) => {
    const r = check(cin)
    expect(r.valid).toBe(true)
    expect(r.errors).toEqual([])
    expect(r.notes).toEqual([])
    expect(r.facts.entity.text).toBe('Company')
    expect(r.facts.listing.text).toBe(listing)
    expect(r.facts.state.text).toBe(state)
    expect(r.facts.year.text).toBe(year)
    expect(r.facts.companyType.text).toBe(type)
  })

  it('accepts small letters and outer spaces', () => {
    const r = check(' l17110mh1973plc019786 ')
    expect(r.valid).toBe(true)
    expect(r.display).toBe('L17110MH1973PLC019786')
    expect(r.original).toBe(' l17110mh1973plc019786 ')
  })

  it('accepts FLC but says its meaning is not confirmed', () => {
    const r = check('L17110MH1973FLC019786')
    expect(r.valid).toBe(true)
    expect(r.facts.companyType.status).toBe('unconfirmed')
    expect(r.facts.companyType.text).toMatch(/meaning not confirmed/i)
  })
})

describe('valid LLPINs', () => {
  it.each(['AAA-1234', 'aaa1234'])('%s is shown as AAA-1234', (line) => {
    const r = check(line)
    expect(r.valid).toBe(true)
    expect(r.kind).toBe('llpin')
    expect(r.display).toBe('AAA-1234')
    expect(r.facts.entity.text).toBe('LLP')
    expect(r.facts.state.text).toBe('Not contained in an LLPIN')
    expect(r.facts.year.text).toBe('Not contained in an LLPIN')
    expect(r.facts.listing.text).toBe('Does not apply')
  })
})

describe('invalid numbers', () => {
  it('L17110MH1973PLC01978: 20 characters, needs 21, nothing decoded', () => {
    const r = check('L17110MH1973PLC01978')
    expect(r.valid).toBe(false)
    expect(r.errors.map((e) => e.code)).toEqual(['WRONG_LENGTH'])
    expect(r.errors[0]!.message).toContain('20 characters')
    expect(r.errors[0]!.message).toContain('21')
    expect(r.parts).toEqual([])
    expect(r.facts.state.status).toBe('unreadable')
  })

  it('L1711OMH1973PLC019786: letter O at position 6, suggested but not changed', () => {
    const r = check('L1711OMH1973PLC019786')
    expect(r.errors).toHaveLength(1)
    expect(r.errors[0]!.positions).toEqual([6])
    expect(r.errors[0]!.message).toContain('letter O')
    expect(r.errors[0]!.message).toContain('Did you mean 0?')
    expect(r.display).toBe('L1711OMH1973PLC019786')
    expect(r.facts.state.text).toBe('Maharashtra')
  })

  it('X17110MH1973PLC019786: position 1 must be L or U', () => {
    expect(codes('X17110MH1973PLC019786')).toEqual(['BAD_LISTING'])
    expect(messages('X17110MH1973PLC019786')).toMatch(/Position 1 must be L .* or U/)
  })

  it('L17110XX1973PLC019786: state not recognised', () => {
    expect(codes('L17110XX1973PLC019786')).toEqual(['BAD_STATE'])
    const text = messages('L17110XX1973PLC019786')
    expect(text).toContain('XX is not a state code we recognise')
    expect(text).not.toMatch(/does not exist/)
  })

  it('L17110MH2073PLC019786: year in the future', () => {
    expect(codes('L17110MH2073PLC019786')).toEqual(['BAD_YEAR'])
    expect(messages('L17110MH2073PLC019786')).toContain('future')
  })

  it('L17110MH1973ABC019786: company type not recognised', () => {
    expect(codes('L17110MH1973ABC019786')).toEqual(['BAD_COMPANY_TYPE'])
    expect(messages('L17110MH1973ABC019786')).toContain('ABC is not a company type code we recognise')
  })

  it('X17110XX1973ABC019786: reports all three errors', () => {
    expect(codes('X17110XX1973ABC019786')).toEqual(['BAD_LISTING', 'BAD_STATE', 'BAD_COMPANY_TYPE'])
    expect(check('X17110XX1973ABC019786').facts.year.text).toBe('1973')
  })

  it('AAA-12B4: B is where a digit belongs', () => {
    const r = check('AAA-12B4')
    expect(r.kind).toBe('llpin')
    expect(r.valid).toBe(false)
    expect(r.errors[0]!.message).toContain('B is where a digit belongs')
  })

  it('HELLO: neither', () => {
    const r = check('HELLO')
    expect(r.kind).toBe('unknown')
    expect(r.valid).toBe(false)
    expect(r.errors[0]!.message).toBe('This does not look like a CIN or an LLPIN.')
  })
})

describe('the whole list', () => {
  it('handles an empty box and a box of blank lines', () => {
    for (const text of ['', '\n\n', '   \n\t\n \u200b ']) {
      expect(checkIdentifiers(text, YEAR)).toEqual({
        results: [],
        summary: { checked: 0, valid: 0, invalid: 0, duplicates: 0, notChecked: 0 },
      })
    }
  })

  it('skips blank lines but keeps the original line numbers', () => {
    const { results } = checkIdentifiers('\nAAA-1234\r\n\r\n  \nHELLO\n', YEAR)
    expect(results.map((r) => r.lineNumber)).toEqual([2, 5])
  })

  it('marks later copies, even when typed differently', () => {
    const { results, summary } = checkIdentifiers('AAA-1234\nHELLO\naaa1234\nAAA 1234', YEAR)
    expect(results.map((r) => r.duplicateOf)).toEqual([null, null, 1, 1])
    expect(summary.duplicates).toBe(2)
  })

  it('checks a mixed list in the order pasted', () => {
    const { results, summary } = checkIdentifiers(
      'L17110MH1973PLC019786\nAAA-1234\nL17110XX1973PLC019786\nHELLO\nAAA-1234', YEAR)
    expect(results.map((r) => r.kind)).toEqual(['cin', 'llpin', 'cin', 'unknown', 'llpin'])
    expect(summary).toEqual({ checked: 5, valid: 3, invalid: 2, duplicates: 1, notChecked: 0 })
  })

  it('checks 2,000 lines and says how many were left', () => {
    const text = Array.from({ length: 2001 }, (_, i) => `AAA-${String(i).padStart(4, '0')}`).join('\n\n')
    const { results, summary } = checkIdentifiers(text, YEAR)
    expect(results).toHaveLength(2000)
    expect(summary).toMatchObject({ checked: 2000, valid: 2000, notChecked: 1 })
  })

  it('says a 5,000-character line is too long', () => {
    const r = check('L1' + 'A'.repeat(4998))
    expect(r.valid).toBe(false)
    expect(r.errors.map((e) => e.code)).toEqual(['LINE_TOO_LONG'])
    expect(r.errors[0]!.message).toContain('5,000 characters')
  })
})
