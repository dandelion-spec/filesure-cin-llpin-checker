import { useState } from 'react'
import type { CheckReport } from '../engine/types'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { formatCount } from '../utils/format'
import { ResultActions } from './ResultActions'
import { ResultCards } from './ResultCards'
import { ResultsTable } from './ResultsTable'
import { SummaryBar } from './SummaryBar'

const PAGE_SIZE = 50

interface ResultsSectionProps {
  report: CheckReport
  /** True when the text was edited after this check. */
  outdated: boolean
}

export function Results({ report, outdated }: ResultsSectionProps) {
  const [shown, setShown] = useState(PAGE_SIZE)
  const [openLines, setOpenLines] = useState<ReadonlySet<number>>(new Set())
  // Narrower than this, a 21-character CIN would break across two lines.
  const isWide = useMediaQuery('(min-width: 1200px)')

  const { results, summary } = report
  const remaining = results.length - shown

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
        <ResultActions report={report} />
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
            onClick={() => setShown(shown + PAGE_SIZE)}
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
