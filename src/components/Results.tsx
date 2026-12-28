import { useEffect, useRef, useState } from 'react'
import type { CheckReport } from '../engine/types'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { announceShown } from '../utils/announcements'
import { formatCount } from '../utils/format'
import { ResultActions } from './ResultActions'
import { ResultCards } from './ResultCards'
import { toggleId } from './ResultPieces'
import { ResultsTable } from './ResultsTable'
import { SummaryBar } from './SummaryBar'

const PAGE_SIZE = 50

interface ResultsSectionProps {
  report: CheckReport
  /** True when the text was edited after this check. */
  outdated: boolean
  /** Speaks a sentence to screen reader users. */
  announce: (message: string) => void
}

export function Results({ report, outdated, announce }: ResultsSectionProps) {
  const [shown, setShown] = useState(PAGE_SIZE)
  const [openLines, setOpenLines] = useState<ReadonlySet<number>>(new Set())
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

  const rows = { results: results.slice(0, shown), openLines, onToggle: toggle }
  const heading = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <SummaryBar summary={summary} />
        <ResultActions report={report} announce={announce} />
      </div>
      {outdated && (
        <p className="rounded-lg bg-note-pale px-3 py-2 text-sm text-note">
          You changed the list after this check. Press “Check numbers” to update the results.
        </p>
      )}
    </div>
  )

  return (
    <div className="animate-reveal space-y-4">
      {isWide ? (
        <div className="surface overflow-hidden">
          <div className="px-6 py-5">{heading}</div>
          <ResultsTable {...rows} />
        </div>
      ) : (
        <>
          {heading}
          <ResultCards {...rows} />
        </>
      )}
      {remaining > 0 && (
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={showMore}
            className="press min-h-11 rounded-lg border border-control bg-panel px-4 font-medium hover:border-main hover:text-main active:bg-main-pale"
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
