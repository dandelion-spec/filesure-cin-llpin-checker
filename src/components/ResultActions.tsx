import { Check, Copy, Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { CheckReport } from '../engine/types'
import { copyText, toPlainText } from '../utils/copyResults'
import { downloadCsv } from '../utils/exportCsv'

const BUTTON =
  'press inline-flex min-h-11 flex-auto items-center justify-center gap-2 rounded-lg border border-control bg-panel px-4 text-[15px] font-medium whitespace-nowrap hover:border-main hover:text-main active:bg-main-pale sm:flex-none'

const COPIED_MS = 2500

/** Download and copy. Both cover every checked number, not only the ones on screen. */
export function ResultActions({ report }: { report: CheckReport }) {
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    if (copy !== 'copied') return
    const timer = setTimeout(() => setCopy('idle'), COPIED_MS)
    return () => clearTimeout(timer)
  }, [copy])

  const copied = copy === 'copied'
  const Icon = copied ? Check : Copy
  return (
    <div>
      <div className="flex flex-wrap gap-2 sm:gap-3">
        <button type="button" onClick={() => downloadCsv(report.results)} className={BUTTON}>
          <Download size={16} aria-hidden /> Download CSV
        </button>
        <button
          type="button"
          onClick={async () => setCopy((await copyText(toPlainText(report))) ? 'copied' : 'failed')}
          className={BUTTON}
        >
          <Icon
            key={copy}
            size={16}
            className={`animate-reveal ${copied ? 'text-valid' : ''}`}
            aria-hidden
          />
          {/* Both labels share one cell, so the button never changes width. */}
          <span className="grid text-left *:col-start-1 *:row-start-1">
            <span className={copied ? 'invisible' : ''}>Copy all results</span>
            {copied && (
              <span className="animate-reveal" aria-hidden>
                Copied
              </span>
            )}
          </span>
        </button>
      </div>
      <p role="status" className="sr-only">
        {copied ? 'All results copied' : ''}
      </p>
      {copy === 'failed' && (
        <p role="alert" className="mt-2 text-sm text-invalid">
          Your browser blocked copying. Download the CSV instead.
        </p>
      )}
    </div>
  )
}
