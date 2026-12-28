// Recent checks and the numbers behind the charts.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { AccessibilityView } from '../src/components/AccessibilityView'
import { AnalyticsPanel } from '../src/components/AnalyticsPanel'
import { HistoryView } from '../src/components/HistoryView'
import { checkIdentifiers } from '../src/engine/checkIdentifiers'
import { analyse, percent } from '../src/history/analytics'
import { countResults, createHistory, HISTORY_KEY, MAX_SAVED, MAX_SAVED_CHARS, parseHistory } from '../src/history/historyStore'
import { viewFromHash } from '../src/hooks/useView'

const LIST = 'L17110MH1973PLC019786\nAAA-1234\naaa1234\nHELLO'
const check = (text: string) => checkIdentifiers(text, 2026)
const at = (day: number, hour = 12) => new Date(2026, 11, day, hour).getTime()

/** A stand-in for the browser's storage. It can be told to refuse. */
function fakeStorage(start: Record<string, string> = {}) {
  const items = new Map(Object.entries(start))
  return {
    refuse: false,
    getItem: (key: string) => items.get(key) ?? null,
    setItem(key: string, value: string) {
      if (this.refuse) throw new Error('QuotaExceededError')
      items.set(key, value)
    },
    removeItem: (key: string) => void items.delete(key),
  }
}

describe('saving', () => {
  it('counts what the engine found', () => {
    expect(countResults(check(LIST))).toEqual({
      checked: 4, valid: 3, invalid: 1, duplicates: 1, cin: 1, llpin: 2, unknown: 1,
    })
  })
  it('is still there after the page is loaded again', () => {
    const storage = fakeStorage()
    expect(createHistory(storage).add(LIST, check(LIST), at(28))).toBe('saved')
    const [saved] = createHistory(storage).getChecks()
    expect(saved).toMatchObject({ text: LIST, savedAt: at(28), counts: { checked: 4 } })
    // The saved text gives exactly the same results.
    expect(check(saved!.text)).toEqual(check(LIST))
  })
  it('puts the newest first and keeps a limited number', () => {
    const history = createHistory(fakeStorage())
    for (let i = 0; i < MAX_SAVED + 5; i++) history.add(`AAA-${1000 + i}`, check(`AAA-${1000 + i}`), at(1) + i)
    expect(history.getChecks()).toHaveLength(MAX_SAVED)
    expect(history.getChecks()[0]!.text).toBe(`AAA-${1000 + MAX_SAVED + 4}`)
  })
  it('does not count the same list twice when it is checked again', () => {
    const history = createHistory(fakeStorage())
    history.add(LIST, check(LIST), at(27))
    history.add(LIST, check(LIST), at(28))
    expect(history.getChecks().map((c) => c.savedAt)).toEqual([at(28)])
  })
  it('gives every check its own id, also in the same millisecond', () => {
    const history = createHistory(fakeStorage())
    history.add('AAA-0001', check('AAA-0001'), at(28))
    history.add('AAA-0002', check('AAA-0002'), at(28))
    expect(new Set(history.getChecks().map((c) => c.id)).size).toBe(2)
  })
  it('saves a full list of 2,000 CINs, but not an extremely long text', () => {
    const history = createHistory(fakeStorage())
    const full = Array(2000).fill('L17110MH1973PLC019786').join('\n')
    expect(history.add(full, check(full), at(28))).toBe('saved')
    expect(history.add('A'.repeat(MAX_SAVED_CHARS + 1), check('A'), at(28))).toBe('too-long')
    expect(history.getChecks()).toHaveLength(1)
  })
})

describe('deleting', () => {
  it('removes one check, or all of them, from the browser too', () => {
    const storage = fakeStorage()
    const history = createHistory(storage)
    history.add('AAA-0001', check('AAA-0001'), at(27))
    history.add('AAA-0002', check('AAA-0002'), at(28))
    history.remove(history.getChecks()[0]!.id)
    expect(createHistory(storage).getChecks().map((c) => c.text)).toEqual(['AAA-0001'])
    history.clear()
    expect(history.getChecks()).toEqual([])
    expect(storage.getItem(HISTORY_KEY)).toBeNull()
  })
})

describe('when the browser does not help', () => {
  it('works until the page closes if there is no storage, and says so', () => {
    const history = createHistory(null)
    expect(history.getIsStored()).toBe(false)
    expect(history.add(LIST, check(LIST), at(28))).toBe('not-stored')
    expect(history.getChecks()).toHaveLength(1)
  })
  it('says so when the storage is full', () => {
    const storage = fakeStorage()
    const history = createHistory(storage)
    storage.refuse = true
    expect(history.add(LIST, check(LIST), at(28))).toBe('not-stored')
    expect(history.getIsStored()).toBe(false)
  })
  it('skips damaged data and keeps the rest', () => {
    const good = { id: 'a', savedAt: at(28), text: LIST, counts: countResults(check(LIST)) }
    const bad = [null, 3, {}, { ...good, savedAt: 'today' }, { ...good, savedAt: 1e99 }, { ...good, counts: { checked: -1 } }]
    expect(parseHistory(JSON.stringify([...bad, good]))).toEqual([good])
    for (const json of [null, '', '{', '{}', '"text"']) expect(parseHistory(json)).toEqual([])
  })
  it('notices a change made in another tab', () => {
    const storage = fakeStorage()
    const [one, two] = [createHistory(storage), createHistory(storage)]
    let told = 0
    two.subscribe(() => told++)
    one.add(LIST, check(LIST), at(28))
    two.refresh()
    expect(two.getChecks()).toHaveLength(1)
    expect(told).toBe(1)
  })
})

describe('analytics', () => {
  const history = createHistory(null)
  history.add('AAA-9999', check('AAA-9999'), at(10))
  history.add('AAA-0001\nHELLO', check('AAA-0001\nHELLO'), at(26, 0))
  history.add('AAA-0002', check('AAA-0002'), at(26, 23))
  history.add(LIST, check(LIST), at(28))
  const analytics = analyse(history.getChecks(), new Date(at(28, 18)))

  it('adds up only what is saved', () => {
    expect(analytics).toMatchObject({ checks: 4, checked: 8, valid: 6, invalid: 2, cin: 1, llpin: 5, unknown: 2 })
    expect(analytics.valid + analytics.invalid).toBe(analytics.checked)
    expect(analytics.cin + analytics.llpin + analytics.unknown).toBe(analytics.checked)
  })
  it('shows the last seven days, with zero for a day without checks', () => {
    expect(analytics.days.map((day) => day.date.getDate())).toEqual([22, 23, 24, 25, 26, 27, 28])
    expect(analytics.days.map((day) => day.checked)).toEqual([0, 0, 0, 0, 3, 0, 4])
  })
  it('crosses the end of a month and a year', () => {
    const { days } = analyse([], new Date(2027, 0, 2))
    expect(days.map((day) => day.date.getDate())).toEqual([27, 28, 29, 30, 31, 1, 2])
  })
  it('is all zeros without history', () => {
    const empty = analyse([], new Date(at(28)))
    expect(empty.checked).toBe(0)
    expect(empty.days.every((day) => day.checked === 0)).toBe(true)
  })
  it('never rounds something to 0% or almost everything to 100%', () => {
    expect([percent(1, 2000), percent(1999, 2000), percent(0, 5), percent(5, 5), percent(0, 0), percent(1, 3)])
      .toEqual(['1%', '99%', '0%', '100%', '0%', '33%'])
  })
  it('gives every chart value as text', () => {
    const html = renderToStaticMarkup(createElement(AnalyticsPanel, { analytics }))
    expect(html).toContain('Monday, 28 December')
    expect(html).toContain(': 4 identifiers')
    expect(html).toContain('(75%)')
    expect(html).toContain('LLPIN (LLP)')
  })
})

describe('pages', () => {
  it('opens the view that the address names, and the checker for anything else', () => {
    expect(viewFromHash('#/history')).toBe('history')
    expect(viewFromHash('#/accessibility')).toBe('accessibility')
    for (const hash of ['', '#', '#/', '#/nothing']) expect(viewFromHash(hash)).toBe('checker')
  })
  it('shows an empty state and no chart before the first check', () => {
    const html = renderToStaticMarkup(createElement(HistoryView, { onOpen: () => {}, announce: () => {} }))
    expect(html).toContain('No saved checks yet')
    expect(html).toContain('not a cloud backup')
    expect(html).not.toContain('Clear history')
    expect(html).not.toContain('Identifiers checked')
  })
  it('does not claim a screen reader test that was not done', () => {
    const html = renderToStaticMarkup(createElement(AccessibilityView))
    expect(html).toContain('We have not tested NVDA')
    expect(html).toContain('no screen reader of its own')
    expect(html).not.toMatch(/WCAG|compliant|certified/i)
  })
})
