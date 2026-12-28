// What a screen reader is given: names, structure and spoken messages.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import App from '../src/App'
import { Announcer } from '../src/components/Announcer'
import { ResultCards } from '../src/components/ResultCards'
import { ResultsTable } from '../src/components/ResultsTable'
import { checkIdentifiers } from '../src/engine/checkIdentifiers'
import { ANNOUNCE, announceCheck, announceClear, announceExample, announceShown } from '../src/utils/announcements'

const check = (text: string) => checkIdentifiers(text, 2026)
const table = (text: string, open: number[] = []) => render(ResultsTable, text, open)
const cards = (text: string, open: number[] = []) => render(ResultCards, text, open)
const render = (View: typeof ResultsTable, text: string, open: number[]) =>
  renderToStaticMarkup(createElement(View, { results: check(text).results, openLines: new Set(open), onToggle: () => {} }))

describe('spoken messages', () => {
  it('gives the counts after a check, and never the list', () => {
    const { summary } = check('AAA-1234\nAAA-1234\nHELLO')
    expect(announceCheck(summary)).toBe('Check finished. 3 checked, 2 valid, 1 invalid, 1 duplicate.')
  })
  it('says how many lines were not checked, with one full stop', () => {
    const summary = { checked: 2000, valid: 2000, invalid: 0, duplicates: 0, notChecked: 1 }
    expect(announceCheck(summary)).toBe(
      'Check finished. 2,000 checked, 2,000 valid, 0 invalid, 0 duplicates. 1 line not checked.',
    )
  })
  it('says when the user’s own list can be brought back', () => {
    const { summary } = check('AAA-1234')
    expect(announceExample(summary, true)).toMatch(/^Your list was replaced .* You can undo this\. Check finished/)
    expect(announceExample(summary, false)).toMatch(/^Example added\. Check finished/)
    expect(announceClear(true)).toContain('undo')
    expect(announceClear(false)).not.toContain('undo')
  })
  it('never says more numbers are shown than there are', () => {
    expect(announceShown(100, 60)).toBe('Showing 60 of 60.')
    expect(announceShown(100, 2000)).toBe('Showing 100 of 2,000.')
  })
  it('keeps every message short', () => {
    for (const text of Object.values(ANNOUNCE)) expect(text.length).toBeLessThan(70)
  })
  it('is one polite region', () => {
    const html = renderToStaticMarkup(createElement(Announcer, { announcement: { id: 1, text: 'Hello.' } }))
    expect(html).toContain('role="status"')
    expect(html).toContain('Hello.')
  })
  it('changes even when the same words are said twice', () => {
    const say = (id: number) =>
      renderToStaticMarkup(createElement(Announcer, { announcement: { id, text: 'Hello.' } }))
    expect(say(1)).not.toBe(say(2))
  })
})

describe('structure', () => {
  const page = renderToStaticMarkup(createElement(App))
  it('has one main area, one h1 and one live region', () => {
    expect(page.match(/<main/g)).toHaveLength(1)
    expect(page.match(/<h1/g)).toHaveLength(1)
    expect(page.match(/role="(status|alert)"|aria-live/g)).toHaveLength(1)
  })
  it('labels the text box and describes what belongs in it', () => {
    expect(page).toContain('<label for="numbers"')
    expect(page).toContain('aria-describedby="format-hint"')
    expect(page).toContain('id="format-hint"')
  })
  it('gives each table row its number as a header, and each column a name', () => {
    const html = table('AAA-1234\nHELLO')
    expect(html.match(/<th scope="row"/g)).toHaveLength(2)
    expect(html.match(/<th scope="col"/g)).toHaveLength(9)
    expect(html).toContain('<caption')
    expect(html).not.toMatch(/<td[^>]*><\/td>/)
  })
  it('makes each card number a heading, with its details one level below', () => {
    const html = cards('L17110MH1973PLC019786\nAAA-1234', [1])
    expect(html.match(/<h3/g)).toHaveLength(2)
    expect(html).toMatch(/<h4[^>]*>Breakdown/)
    expect(table('AAA-1234', [1])).toMatch(/<h3[^>]*>Breakdown/)
  })
  it('tells the details buttons apart and says whether they are open', () => {
    for (const html of [table('AAA-1234\nHELLO', [2]), cards('AAA-1234\nHELLO', [2])]) {
      expect(html).toContain('<span class="sr-only"> for line 1</span>')
      expect(html).toMatch(/id="toggle-1" aria-expanded="false"/)
      expect(html).toMatch(/id="toggle-2" aria-expanded="true" aria-controls="details-2"/)
      expect(html).toContain('aria-label="Details for line 2"')
    }
  })
  it('hides every decorative icon', () => {
    for (const html of [page, table('X17110XX2073ABC019786\nL17110MH1973PTC019786', [1, 2])]) {
      for (const icon of html.match(/<svg[^>]*>/g) ?? []) expect(icon).toContain('aria-hidden="true"')
    }
  })
  it('says valid or invalid in words, not only in colour', () => {
    expect(table('AAA-1234')).toContain('Format valid')
    expect(table('HELLO')).toContain('Invalid format')
  })
})
