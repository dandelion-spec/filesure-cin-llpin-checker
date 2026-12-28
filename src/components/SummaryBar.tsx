import { CircleCheck, CircleX, Copy } from 'lucide-react'
import { MAX_LINES } from '../engine/inputProcessor'
import type { Summary } from '../engine/types'
import { CountUp } from './CountUp'
import { formatCount, plural } from '../utils/format'

export function SummaryBar({ summary, play }: { summary: Summary; play: boolean }) {
  const { checked, valid, invalid, duplicates, notChecked } = summary
  return (
    <div>
      <h2 className="flex flex-wrap items-center gap-x-5 gap-y-1 text-base font-medium sm:gap-x-6">
        <span className="sr-only">Results:</span>
        <span className="text-lg font-semibold">
          <CountUp value={checked} play={play} /> checked
        </span>
        <span className="inline-flex items-center gap-1.5 text-valid">
          <CircleCheck size={18} aria-hidden /> <CountUp value={valid} play={play} /> valid
        </span>
        <span className="inline-flex items-center gap-1.5 text-invalid">
          <CircleX size={18} aria-hidden /> <CountUp value={invalid} play={play} /> invalid
        </span>
        <span className="inline-flex items-center gap-1.5 text-quiet">
          <Copy size={16} aria-hidden /> {plural(duplicates, 'duplicate')}
        </span>
      </h2>
      {notChecked > 0 && (
        <p className="mt-2 text-sm text-note">
          {plural(notChecked, 'line')} not checked. The limit is {formatCount(MAX_LINES)} lines at a time, so check the
          rest separately.
        </p>
      )}
    </div>
  )
}
