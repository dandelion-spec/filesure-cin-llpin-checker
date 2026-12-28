import { CircleCheck, CircleX, Copy } from 'lucide-react'
import { MAX_LINES } from '../engine/inputProcessor'
import type { Summary } from '../engine/types'
import { formatCount, plural } from '../utils/format'

/** One sentence for screen readers, which hear it after every check. */
export function summaryText({ checked, valid, invalid, duplicates, notChecked }: Summary): string {
  const text = `${formatCount(checked)} checked, ${formatCount(valid)} valid, ${formatCount(invalid)} invalid, ${plural(duplicates, 'duplicate')}`
  return notChecked > 0 ? `${text}. ${plural(notChecked, 'line')} not checked.` : text
}

export function SummaryBar({ summary }: { summary: Summary }) {
  const { checked, valid, invalid, duplicates, notChecked } = summary
  return (
    <div>
      <h2 className="flex flex-wrap items-center gap-x-5 gap-y-1 text-base font-medium sm:gap-x-6">
        <span className="text-lg font-semibold">{formatCount(checked)} checked</span>
        <span className="inline-flex items-center gap-1.5 text-valid">
          <CircleCheck size={18} aria-hidden /> {formatCount(valid)} valid
        </span>
        <span className="inline-flex items-center gap-1.5 text-invalid">
          <CircleX size={18} aria-hidden /> {formatCount(invalid)} invalid
        </span>
        <span className="inline-flex items-center gap-1.5 text-quiet">
          <Copy size={16} aria-hidden /> {plural(duplicates, 'duplicate')}
        </span>
      </h2>
      {notChecked > 0 && (
        <p className="mt-2 text-sm text-note">
          {plural(notChecked, 'line')} not checked. The limit is {formatCount(MAX_LINES)} lines at a
          time, so check the rest separately.
        </p>
      )}
    </div>
  )
}
