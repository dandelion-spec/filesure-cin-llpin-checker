// The movement must never hide, delay or drop a result.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ResultsTable } from '../src/components/ResultsTable'
import { arrival } from '../src/components/ResultPieces'
import { checkIdentifiers } from '../src/engine/checkIdentifiers'
import { neighbour } from '../src/hooks/useView'
import css from '../src/index.css?raw'

const list = (count: number) => Array.from({ length: count }, (_, i) => `AAA-${String(i).padStart(4, '0')}`).join('\n')
const table = (count: number, arriving: boolean) =>
  renderToStaticMarkup(
    createElement(ResultsTable, {
      results: checkIdentifiers(list(count), 2026).results,
      openLines: new Set<number>(),
      onToggle: () => {},
      arriving,
    }),
  )

describe('results that arrive one by one', () => {
  it.each([1, 12, 13, 2000])('has all %i results on the page from the start', (count) => {
    const html = table(count, true)
    expect(html.match(/<tbody/g)).toHaveLength(count)
    expect(html.match(/Format valid/g)).toHaveLength(count)
  })
  it('gives the first 12 their own moment and the rest one shared moment', () => {
    const delays = Array.from({ length: 2000 }, (_, i) => JSON.stringify(arrival(true, i, '').style))
    expect(new Set(delays.slice(0, 12)).size).toBe(12)
    expect(new Set(delays.slice(12)).size).toBe(1)
  })
  it('does not move results that were already seen', () => {
    expect(table(3, false)).not.toContain('arriving')
  })
})

describe('sliding between pages', () => {
  it('follows the order of the menu and stops at the ends', () => {
    expect(neighbour('checker', 1)).toBe('history')
    expect(neighbour('history', 1)).toBe('accessibility')
    expect(neighbour('accessibility', -1)).toBe('history')
    expect(neighbour('checker', -1)).toBeNull()
    expect(neighbour('accessibility', 1)).toBeNull()
  })
})

describe('styles', () => {
  it('stops every animation and transition when motion is off', () => {
    expect(css).toMatch(/\[data-motion='off'\] \*[\s\S]*animation: none !important;\s*transition: none !important;/)
  })
  it('never uses gold for text of its own', () => {
    expect(css).not.toMatch(/[^-]color: var\(--color-gold\)/)
  })
  it('does not position a group of table rows, which Safari ignores', () => {
    const rowCard = css.slice(css.indexOf('@utility row-card'), css.indexOf('/* Every button'))
    expect(rowCard).not.toContain('position: relative')
    expect(rowCard).not.toContain('position: absolute')
  })
})
