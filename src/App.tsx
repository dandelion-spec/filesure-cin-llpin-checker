// TEMPORARY test screen for Phase 1. It only shows what the engine returns.
// Phase 2 replaces this file with the real page.
import { useState } from 'react'
import { checkIdentifiers } from './engine/checkIdentifiers'

const SAMPLE = `L17110MH1973PLC019786
U78100UW2026PTC257434
aaa1234
L1711OMH1973PLC019786
X17110XX1973ABC019786
L17110MH1973PLC01978
L17110MH1973FLC019786
AAA-12B4
HELLO
AAA-1234`

export default function App() {
  const [text, setText] = useState(SAMPLE)
  const { results, summary } = checkIdentifiers(text, new Date().getFullYear())

  return (
    <main className="mx-auto max-w-3xl p-4 text-[#182033]">
      <h1 className="text-2xl font-semibold">Phase 1: engine test screen</h1>
      <p className="mt-2">
        A plain, temporary screen to try the rules. The designed page comes in Phase 2. Change the
        text and the results update as you type.
      </p>
      <label htmlFor="numbers" className="mt-4 block font-medium">
        One CIN or LLPIN per line
      </label>
      <textarea
        id="numbers"
        rows={11}
        spellCheck={false}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="mt-1 w-full rounded border border-gray-400 bg-white p-3 font-mono text-base"
      />
      <p className="my-4 font-medium" role="status">
        {summary.checked} checked, {summary.valid} valid, {summary.invalid} invalid,{' '}
        {summary.duplicates} duplicate{summary.duplicates === 1 ? '' : 's'}
        {summary.notChecked > 0 && `, ${summary.notChecked} not checked (limit reached)`}
      </p>
      <ol>
        {results.slice(0, 50).map((r) => (
          <li key={r.lineNumber} className="border-t border-gray-300 py-3">
            <p className="font-mono break-all">
              Line {r.lineNumber}: {r.display.slice(0, 60)}
            </p>
            <p className={r.valid ? 'font-medium text-[#15803D]' : 'font-medium text-[#B91C1C]'}>
              {r.valid ? 'Format valid. Not checked against MCA records.' : 'Invalid format'}
              {r.duplicateOf !== null && ` Same as line ${r.duplicateOf}.`}
            </p>
            {r.errors.map((e) => (
              <p key={e.code + e.message}>{e.message}</p>
            ))}
            {r.kind !== 'unknown' && (
              <p className="text-[#4B5563]">
                {r.facts.entity.text} | Listing: {r.facts.listing.text} | State: {r.facts.state.text} |
                Year: {r.facts.year.text} | Type: {r.facts.companyType.text}
              </p>
            )}
            {[...r.notes, ...r.changes].map((n) => (
              <p key={n} className="text-[#92400E]">{n}</p>
            ))}
          </li>
        ))}
      </ol>
    </main>
  )
}
