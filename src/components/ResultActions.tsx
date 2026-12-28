import { Check, Copy, Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { CheckReport } from '../engine/types'
import { ANNOUNCE } from '../utils/announcements'
import { copyText, toPlainText } from '../utils/copyResults'
import { downloadCsv } from '../utils/exportCsv'

const BUTTON =
  'press inline-flex min-h-11 flex-auto items-center justify-center gap-2 rounded-xl border border-control bg-panel px-4 text-[0.9375rem] font-medium max-w-full text-main hover:border-main hover:bg-soft active:bg-main-pale sm:flex-none'

interface ResultActionsProps {
  report: CheckReport
  announce: (message: string) => void
}

const COPIED_MS = 2500

/** Download and copy. Both cover every checked number, not only the ones on screen. */
export function ResultActions({ report, announce }: ResultActionsProps) {
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle')
  const [downloads, setDownloads] = useState(0)
  const [showDownloaded, setShowDownloaded] = useState(false)

  useEffect(() => {
    if (downloads === 0) return
    setShowDownloaded(true)
    const timer = setTimeout(() => setShowDownloaded(false), COPIED_MS)
    return () => clearTimeout(timer)
  }, [downloads])

  useEffect(() => {
    if (copy !== 'copied') return
    const timer = setTimeout(() => setCopy('idle'), COPIED_MS)
    return () => clearTimeout(timer)
  }, [copy])

  async function copyAll() {
    const worked = await copyText(toPlainText(report))
    setCopy(worked ? 'copied' : 'failed')
    announce(worked ? ANNOUNCE.copied : ANNOUNCE.copyFailed)
  }

  const copied = copy === 'copied'
  const Icon = copied ? Check : Copy
  return (
    <div>
      <div className="flex flex-wrap gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => {
            downloadCsv(report.results)
            setDownloads(downloads + 1)
            announce(ANNOUNCE.download)
          }}
          className={BUTTON}
        >
          {showDownloaded ? (
            <Check key={downloads} size={16} className="draw text-valid" aria-hidden />
          ) : (
            <Download size={16} className="nudge-down" aria-hidden />
          )}{' '}
          Download CSV
        </button>
        <button type="button" onClick={copyAll} className={BUTTON}>
          <Icon key={copy} size={16} className={copied ? 'draw text-valid' : 'animate-reveal'} aria-hidden />
          {/* Both labels share one cell, so the button never changes width. The
              first one only fades, so the button keeps its name for screen readers. */}
          <span className="grid text-left *:col-start-1 *:row-start-1">
            <span className={copied ? 'opacity-0' : ''}>Copy all results</span>
            {copied && (
              <span className="animate-reveal" aria-hidden>
                Copied
              </span>
            )}
          </span>
        </button>
      </div>
      {copy === 'failed' && <p className="mt-2 text-sm text-invalid">{ANNOUNCE.copyFailed}</p>}
    </div>
  )
}
