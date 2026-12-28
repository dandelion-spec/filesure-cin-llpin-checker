// The CSV file and the copied text.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { HowItWorksContent } from '../src/components/HowItWorks'
import { checkIdentifiers } from '../src/engine/checkIdentifiers'
import { EXAMPLE } from '../src/example'
import { copyText, toPlainText } from '../src/utils/copyResults'
import { csvFileName, toCsv } from '../src/utils/exportCsv'

const check = (text: string) => checkIdentifiers(text, 2026)

/** A small CSV reader that follows RFC 4180, so the tests do not trust our own code. */
function readCsv(csv: string): string[][] {
  const rows: string[][] = [[]]
  let cell = ''
  let quoted = false
  for (let i = 0; i < csv.length; i++) {
    const char = csv[i]!
    if (quoted) {
      if (char !== '"') cell += char
      else if (csv[i + 1] === '"') cell += csv[++i]
      else quoted = false
    } else if (char === '"') quoted = true
    else if (char === ',') {
      rows.at(-1)!.push(cell)
      cell = ''
    } else if (char === '\r' && csv[i + 1] === '\n') {
      rows.at(-1)!.push(cell)
      cell = ''
      rows.push([])
      i++
    } else cell += char
  }
  return rows.slice(0, -1)
}

/** The rows as objects, for example { Line: '1', Original: '…' }. */
function csvRows(text: string): Record<string, string>[] {
  const [header, ...rows] = readCsv(toCsv(check(text).results).slice(1))
  return rows.map((row) => {
    expect(row).toHaveLength(header!.length)
    return Object.fromEntries(header!.map((name, i) => [name, row[i]!]))
  })
}

describe('CSV', () => {
  it('has every answer for a valid CIN', () => {
    expect(csvRows(' l17110mh1973plc019786')[0]).toEqual({
      Line: '1',
      Original: ' l17110mh1973plc019786',
      Cleaned: 'L17110MH1973PLC019786',
      Result: 'Format valid',
      Problems: '',
      Entity: 'Company',
      Listing: 'Listed',
      State: 'Maharashtra',
      Year: '1973',
      'Company type': 'Public limited company',
      Notes: '',
      'Same as line': '',
      'MCA record': 'Not checked',
    })
  })
  it('keeps the order, the line numbers and the duplicates', () => {
    const rows = csvRows('U78100UW2026PTC257434\n\naaa1234\nL17110MH1973PLC019786\nAAA-1234')
    expect(rows.map((r) => r.Line)).toEqual(['1', '3', '4', '5'])
    expect(rows.map((r) => r.Cleaned)).toEqual([
      'U78100UW2026PTC257434', 'AAA-1234', 'L17110MH1973PLC019786', 'AAA-1234',
    ])
    expect(rows.map((r) => r['Same as line'])).toEqual(['', '', '', '3'])
  })
  it('lists every problem and still has the parts that are correct', () => {
    const [row] = csvRows('L17110XX2073PLC019786')
    expect(row!.Problems).toContain('XX is not a state code we recognise')
    expect(row!.Problems).toContain('The year 2073 is in the future')
    expect(row).toMatchObject({ Result: 'Invalid format', Listing: 'Listed', State: 'Not known', Year: '2073' })
  })
  it('keeps commas, quotes and other languages in one cell', () => {
    const odd = 'He said "yes, no", नमस्ते 😀'
    expect(csvRows(`${odd}\nAAA-1234`).map((r) => r.Original)).toEqual([odd, 'AAA-1234'])
  })
  it('never lets a cell start as a formula', () => {
    const attacks = ['=1+1', '+1+1', '-1+1', '@SUM(A1)', '\t=1+1', '  =HYPERLINK("http://x.example","a")', '＝1+1', '=cmd|\' /C calc\'!A0']
    for (const row of csvRows(attacks.join('\n'))) {
      for (const [name, value] of Object.entries(row)) {
        expect(value, `${name} of line ${row.Line}`).not.toMatch(/^\s*[=+\-@＝＋－＠]/)
      }
      expect(row.Original).toBe(`'${attacks[Number(row.Line) - 1]}`)
    }
  })
  it('protects an LLPIN that Excel would turn into a date', () => {
    const [sep, normal] = csvRows('SEP-2024\nAAA-1234')
    expect(sep).toMatchObject({ Original: "'SEP-2024", Cleaned: "'SEP-2024", Result: 'Format valid' })
    expect(normal!.Original).toBe('AAA-1234')
  })
  it('protects a long number that Excel would round, and leaves the year a number', () => {
    expect(csvRows('123456789012345678901')[0]!.Original).toBe("'123456789012345678901")
    expect(csvRows('L17110MH1973PLC019786')[0]!.Year).toBe('1973')
  })
  it('starts with the mark that tells Excel it is UTF-8, and uses Windows line ends', () => {
    const csv = toCsv(check('AAA-1234').results)
    expect(csv.startsWith('\uFEFFLine,Original,')).toBe(true)
    expect(csv.split('\r\n')).toHaveLength(3)
  })
  it('exports all 2,000 rows, not only the 50 on screen', () => {
    const text = Array.from({ length: 2001 }, (_, i) => `AAA-${String(i).padStart(4, '0')}`).join('\n')
    expect(csvRows(text)).toHaveLength(2000)
  })
  it('names the file with the date', () => {
    expect(csvFileName(new Date(2026, 0, 5))).toBe('cin-llpin-results-2026-01-05.csv')
  })
})

describe('copied text', () => {
  it('is readable and complete', () => {
    expect(toPlainText(check('L17110MH2073PLC019786\nAAA-1234\naaa1234'))).toBe(
      `CIN & LLPIN Checker
3 checked, 2 valid, 1 invalid, 1 duplicate
Only the format was checked, not MCA records.

Line 1: L17110MH2073PLC019786
Invalid format
Problem: The year 2073 is in the future (positions 9 to 12).
Entity: Company
Listing: Listed
State: Maharashtra
Year: 2073
Company type: Public limited company

Line 2: AAA-1234
Format valid
Entity: LLP
Listing: Does not apply
State, year: Not contained in an LLPIN
Company type: Does not apply

Line 3: AAA-1234
Format valid
Entity: LLP
Listing: Does not apply
State, year: Not contained in an LLPIN
Company type: Does not apply
Same as line 2`,
    )
  })
  it('includes every problem and note', () => {
    const text = toPlainText(check('X17110XX1973ABC019786\nL17110MH1973PTC019786'))
    expect(text.match(/Problem: /g)).toHaveLength(3)
    expect(text).toContain('Note: Unusual, please double-check')
  })
  it('never claims a company is active, registered or verified', () => {
    expect(toPlainText(check(EXAMPLE)) + toCsv(check(EXAMPLE).results)).not.toMatch(
      /\b(active|registered|genuine|exists|verified)\b/i,
    )
  })
})

describe('copying', () => {
  it('uses the clipboard', async () => {
    const writeText = vi.fn(async () => {})
    const fallback = vi.fn(() => false)
    expect(await copyText('hello', { writeText }, fallback)).toBe(true)
    expect(writeText).toHaveBeenCalledWith('hello')
    expect(fallback).not.toHaveBeenCalled()
  })
  it('tries the older way when the clipboard refuses or is missing', async () => {
    const refuse = { writeText: async () => Promise.reject(new Error('NotAllowedError')) }
    expect(await copyText('hello', refuse, () => true)).toBe(true)
    expect(await copyText('hello', undefined, () => true)).toBe(true)
  })
  it('says so when nothing worked', async () => {
    const refuse = { writeText: async () => Promise.reject(new Error('NotAllowedError')) }
    expect(await copyText('hello', refuse, () => false)).toBe(false)
  })
})

describe('How this works', () => {
  const html = renderToStaticMarkup(createElement(HowItWorksContent))
  it('covers every topic and links to the MCA website', () => {
    for (const text of ['What is a CIN?', 'What is an LLPIN?', 'How a CIN is read', 'How an LLPIN is checked', 'What we check', 'What we do not check', 'Why a valid format is not proof', 'href="https://www.mca.gov.in/"', 'our code lists are not official']) {
      expect(html).toContain(text)
    }
  })
  it('explains its example the way the engine reads it', () => {
    const parts = check('L17110MH1973PLC019786').results[0]!.parts
    for (const { text, label } of parts) expect(html).toMatch(new RegExp(`>${text}</span> <span[^>]*>${label}<`))
  })
})
