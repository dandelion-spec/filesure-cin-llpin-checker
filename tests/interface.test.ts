// Checks what the page shows for a result, without opening a browser.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ResultCards } from '../src/components/ResultCards'
import { ResultsTable } from '../src/components/ResultsTable'
import { summaryText } from '../src/components/SummaryBar'
import { checkIdentifiers } from '../src/engine/checkIdentifiers'
import { EXAMPLE } from '../src/example'
import { checklist, factColumns } from '../src/utils/describeResult'
import { shorten } from '../src/utils/format'

const check = (text: string) => checkIdentifiers(text, 2026)
const one = (line: string) => check(line).results[0]!

/** The visible words of the table and of the cards. */
function views(text: string, open: number[] = []) {
  const props = { results: check(text).results, openLines: new Set(open), onToggle: () => {} }
  return [ResultsTable, ResultCards].map((View) =>
    renderToStaticMarkup(createElement(View, props)).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '),
  )
}

describe('always visible, in the table and in the cards', () => {
  it('shows all six answers for a valid CIN', () => {
    for (const view of views('L17110MH1973PLC019786')) {
      for (const text of ['Format valid', 'Not checked against MCA records', 'Company', 'Listed', 'Maharashtra', '1973', 'Public limited company']) {
        expect(view).toContain(text)
      }
    }
  })
  it('shows the main error and counts the others', () => {
    for (const view of views('X17110XX1973ABC019786')) {
      expect(view).toContain('Invalid format')
      expect(view).toContain('Position 1 must be L')
      expect(view).toContain('2 more problems in the details')
      expect(view).not.toContain('ABC is not a company type')
    }
  })
  it('shows a future year next to its error', () => {
    for (const view of views('L17110MH2073PLC019786')) {
      expect(view.match(/ 2073 /g)).toHaveLength(3) // in the number, as the year, in the error
      expect(view).toContain('The year 2073 is in the future')
      expect(view).toContain('Maharashtra')
    }
  })
  it('marks a duplicate and an unusual number', () => {
    for (const view of views('L17110MH1973PTC019786\nL17110MH1973PTC019786')) {
      expect(view).toContain('Same as line 1')
      expect(view).toContain('Unusual, please double-check')
    }
  })
  it('shortens a very long line', () => {
    for (const view of views('L1' + 'A'.repeat(4998))) {
      expect(view).toContain('too long')
      expect(view.length).toBeLessThan(600)
    }
  })
})

describe('after View details', () => {
  it('shows every error, the parts and the MCA line', () => {
    for (const view of views('X17110XX1973ABC019786', [1])) {
      expect(view).toContain('XX is not a state code we recognise')
      expect(view).toContain('ABC is not a company type code we recognise')
      expect(view).toContain('Registration number')
      expect(view).toContain('MCA record: not checked')
    }
  })
  it('never claims a company is active, registered or verified', () => {
    for (const view of views(EXAMPLE, [1, 2, 3, 4, 5, 6, 7])) {
      expect(view).not.toMatch(/\b(active|registered|exists|verified)\b/i)
    }
  })
})

describe('helpers', () => {
  it('fills exactly five table columns for every kind of result', () => {
    for (const line of ['L17110MH1973PLC019786', 'AAA-1234', 'L17110', 'AAA-12B4', 'HELLO', 'X17110XX2073ABC019786']) {
      expect(factColumns(one(line)).reduce((sum, c) => sum + c.span, 0), line).toBe(5)
    }
  })
  it('shares a cell only when the whole answer is missing', () => {
    const spans = (line: string) => factColumns(one(line)).map((c) => c.span)
    expect(spans('AAA-1234')).toEqual([1, 1, 2, 1])
    expect(spans('L17110MH1973PLC01978')).toEqual([1, 4])
    expect(spans('X17110XX1973ABC019786')).toEqual([1, 1, 1, 1, 1])
  })
  it('does not say codes were checked when the length is wrong', () => {
    expect(checklist(one('L17110')).map((i) => i.outcome)).toEqual(['failed', 'skipped', 'skipped'])
  })
  it('writes the summary sentence', () => {
    expect(summaryText(check(EXAMPLE).summary)).toBe('7 checked, 4 valid, 3 invalid, 1 duplicate')
  })
  it('shortens without cutting an emoji in half', () => {
    expect(shorten('😀😀😀😀', 3)).toBe('😀😀…')
    expect(shorten('abc', 3)).toBe('abc')
  })
})
