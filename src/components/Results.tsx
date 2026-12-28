import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { CheckReport } from '../engine/types'
import { isMotionOff } from '../hooks/motionSetting'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { announceShown } from '../utils/announcements'
import { formatCount } from '../utils/format'
import { ResultActions } from './ResultActions'
import { ResultCards } from './ResultCards'
import { toggleId } from './ResultPieces'
import { ResultsTable } from './ResultsTable'
import { SummaryBar } from './SummaryBar'

const PAGE_SIZE = 50
/** Longer than the last delay plus its movement, see arrival() in ResultPieces. */
const ARRIVE_MS = 3000

interface ResultsSectionProps {
  report: CheckReport
  /** True when the text was edited after this check. */
  outdated: boolean
  /** Speaks a sentence to screen reader users. */
  announce: (message: string) => void
  /** A line above the results, such as when a saved check was made. */
  note: ReactNode
  /** True right after a check. Then the results arrive one by one. */
  fresh: boolean
}

export function Results({ report, outdated, announce, note, fresh }: ResultsSectionProps) {
  const [shown, setShown] = useState(PAGE_SIZE)
  const [openLines, setOpenLines] = useState<ReadonlySet<number>>(new Set())
  // Only once: coming back to this page or opening an old check does not replay it.
  const [arriving, setArriving] = useState(() => fresh && !isMotionOff())
  useEffect(() => {
    const timer = setTimeout(() => setArriving(false), ARRIVE_MS)
    return () => clearTimeout(timer)
  }, [])
  // Narrower than this (1200 px), a 21-character CIN would break across two
  // lines. In rem, so that people with large browser text get the cards.
  const isWide = useMediaQuery('(min-width: 75rem)')

  const { results, summary } = report
  const remaining = results.length - shown

  // "Show more" can disappear when it is pressed, which would lose the keyboard
  // focus. So the focus moves to the first of the new results.
  const firstNewLine = useRef<number | null>(null)
  useEffect(() => {
    if (firstNewLine.current === null) return
    document.getElementById(toggleId(firstNewLine.current))?.focus()
    firstNewLine.current = null
  }, [shown])

  function showMore() {
    firstNewLine.current = results[shown]?.lineNumber ?? null
    setShown(shown + PAGE_SIZE)
    announce(announceShown(shown + PAGE_SIZE, results.length))
  }

  function toggle(lineNumber: number) {
    setOpenLines((current) => {
      const next = new Set(current)
      if (!next.delete(lineNumber)) next.add(lineNumber)
      return next
    })
  }

  const rows = { results: results.slice(0, shown), openLines, onToggle: toggle, arriving }
  const heading = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <SummaryBar summary={summary} play={arriving} />
        <ResultActions report={report} announce={announce} />
      </div>
      <p className="text-sm text-quiet">{note}</p>
      {outdated && (
        <p className="rounded-xl bg-note-pale px-3 py-2 text-sm text-note">
          You changed the list after this check. Press “Check identifiers” to update the results.
        </p>
      )}
    </div>
  )

  return (
    <div className="space-y-4">
      {heading}
      {isWide ? <ResultsTable {...rows} /> : <ResultCards {...rows} />}
      {remaining > 0 && (
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={showMore}
            className="press min-h-11 rounded-xl border border-control bg-panel px-4 font-medium text-main hover:border-main hover:bg-soft active:bg-main-pale"
          >
            Show {Math.min(PAGE_SIZE, remaining)} more
          </button>
          <p className="text-sm text-quiet">
            Showing {formatCount(shown)} of {formatCount(results.length)}
          </p>
        </div>
      )}
    </div>
  )
}
