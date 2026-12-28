import { CircleCheck, CircleX, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { splitLines, trimLine } from '../engine/inputProcessor'
import { analyse } from '../history/analytics'
import { MAX_SAVED, type SavedCheck } from '../history/historyStore'
import { history, useHistory } from '../hooks/useHistory'
import { VIEW_LINKS } from '../hooks/useView'
import { ANNOUNCE, announceDeleted } from '../utils/announcements'
import { formatCount, formatDateTime, plural, shorten } from '../utils/format'
import { AnalyticsPanel } from './AnalyticsPanel'
import { ConfirmDialog } from './ConfirmDialog'
import { PageTitle } from './PageTitle'

const BUTTON =
  'press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-control bg-panel px-4 text-[0.9375rem] font-medium whitespace-nowrap text-main hover:border-main hover:bg-soft active:bg-main-pale'

interface HistoryViewProps {
  onOpen: (check: SavedCheck) => void
  announce: (message: string) => void
}

function SavedCheckCard({ check, onOpen, onDelete }: { check: SavedCheck; onOpen: () => void; onDelete: () => void }) {
  const { counts, text, savedAt } = check
  const when = formatDateTime(savedAt)
  const first = trimLine(splitLines(text).lines[0]?.original ?? '')
  return (
    <li className="surface flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4 transition duration-150 hover:border-accent sm:px-6">
      <div className="min-w-0">
        <h3 className="font-semibold">
          <time dateTime={new Date(savedAt).toISOString()}>{when}</time>
        </h3>
        <p className="mt-1 text-[0.9375rem]">
          <span className="font-mono break-all">{shorten(first, 42)}</span>
          {counts.checked > 1 && <span className="text-quiet"> and {formatCount(counts.checked - 1)} more</span>}
        </p>
        <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className="inline-flex items-center gap-1.5 text-valid">
            <CircleCheck size={16} aria-hidden /> {formatCount(counts.valid)} valid
          </span>
          <span className="inline-flex items-center gap-1.5 text-invalid">
            <CircleX size={16} aria-hidden /> {formatCount(counts.invalid)} invalid
          </span>
          {counts.duplicates > 0 && <span className="text-quiet">{plural(counts.duplicates, 'duplicate')}</span>}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onOpen} className={BUTTON}>
          Open results<span className="sr-only"> from {when}</span>
        </button>
        <button type="button" onClick={onDelete} data-delete className={BUTTON}>
          <Trash2 size={16} aria-hidden /> Delete<span className="sr-only"> the check from {when}</span>
        </button>
      </div>
    </li>
  )
}

/** Recent checks and the charts made from them. */
export function HistoryView({ onOpen, announce }: HistoryViewProps) {
  const { checks, isStored } = useHistory()
  const [confirming, setConfirming] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  function deleteCheck(id: string, index: number) {
    // The pressed button disappears, so the focus moves to the next one.
    flushSync(() => history.remove(id))
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[data-delete]')
    const next = buttons?.[Math.min(index, buttons.length - 1)] ?? headingRef.current
    next?.focus()
    announce(announceDeleted(history.getChecks().length))
  }

  function clearAll() {
    flushSync(() => {
      setConfirming(false)
      history.clear()
    })
    headingRef.current?.focus()
    announce(ANNOUNCE.historyCleared)
  }

  return (
    <div className="mx-auto max-w-[60rem]">
      <PageTitle view="history" title="History">
        <p>
          Your last {MAX_SAVED} checks, saved in this browser on this device. No account is needed, and nothing is sent
          to us.
        </p>
        <p className="text-quiet">
          This is not a cloud backup. The checks are not on your other devices, and they are gone if you clear your
          browser data. On a shared computer, other people can open this list, so clear it when you finish.
        </p>
      </PageTitle>

      {!isStored && (
        <p className="mt-6 rounded-xl bg-note-pale px-4 py-3 text-[0.9375rem] text-note">
          Your browser did not let this page save. These checks will be gone when you close or reload it.
        </p>
      )}

      <section aria-labelledby="recent-title" className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="recent-title" ref={headingRef} tabIndex={-1} className="text-xl font-semibold">
            Recent checks
          </h2>
          {checks.length > 0 && (
            <button type="button" onClick={() => setConfirming(true)} className={BUTTON}>
              Clear history
            </button>
          )}
        </div>
        {checks.length === 0 ? (
          <div className="surface mt-4 p-6">
            <p className="font-medium">No saved checks yet</p>
            <p className="mt-1 text-quiet">
              Check your own list and it will appear here. The example list is not saved.
            </p>
            <a
              href={VIEW_LINKS.checker}
              className="mt-2 inline-flex min-h-11 items-center font-medium text-main underline underline-offset-4 hover:text-main-dark"
            >
              Go to the checker
            </a>
          </div>
        ) : (
          <ul ref={listRef} className="mt-4 space-y-3">
            {checks.map((check, index) => (
              <SavedCheckCard
                key={check.id}
                check={check}
                onOpen={() => onOpen(check)}
                onDelete={() => deleteCheck(check.id, index)}
              />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="analytics-title" className="mt-10">
        <h2 id="analytics-title" className="text-xl font-semibold">
          Analytics
        </h2>
        {checks.length === 0 ? (
          <p className="surface mt-4 p-6 text-quiet">Charts appear here after your first saved check.</p>
        ) : (
          <>
            <p className="mt-1 text-quiet">
              Counted from the saved checks above. A valid format does not mean that a company is registered or active.
            </p>
            <AnalyticsPanel analytics={analyse(checks, new Date())} />
          </>
        )}
      </section>

      {confirming && (
        <ConfirmDialog
          title="Clear history?"
          text={`This deletes ${checks.length === 1 ? 'your saved check' : `all ${checks.length} saved checks`} from this browser. It cannot be undone.`}
          confirmLabel="Clear history"
          onConfirm={clearAll}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  )
}
