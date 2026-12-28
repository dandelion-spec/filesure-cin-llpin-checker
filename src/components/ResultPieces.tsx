// Small pieces shared by the table and the phone cards, so both say the same.
import { ChevronDown, CircleCheck, CircleX, Copy, TriangleAlert } from 'lucide-react'
import type { CheckResult, Fact } from '../engine/types'

export function Status({ valid }: { valid: boolean }) {
  const Icon = valid ? CircleCheck : CircleX
  return (
    <div>
      <span
        className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-sm font-medium whitespace-nowrap ${
          valid ? 'bg-valid-pale text-valid' : 'bg-invalid-pale text-invalid'
        }`}
      >
        <Icon size={16} aria-hidden />
        {valid ? 'Format valid' : 'Invalid format'}
      </span>
      {valid && <p className="mt-1 text-[13px] text-quiet">Not checked against MCA records</p>}
    </div>
  )
}

export function FactText({ fact }: { fact: Fact }) {
  return <span className={fact.status === 'known' ? '' : 'text-quiet'}>{fact.text}</span>
}

export const hasMessages = (r: CheckResult) =>
  r.errors.length > 0 || r.notes.length > 0 || r.duplicateOf !== null

/** The main error, a pointer to any note, and the duplicate mark. */
export function Messages({ result }: { result: CheckResult }) {
  const [main, ...others] = result.errors
  return (
    <div className="space-y-1 text-sm">
      {main && (
        <p className="text-invalid">
          {main.message}
          {others.length > 0 && (
            <span className="text-quiet">
              {' '}
              {others.length === 1 ? '1 more problem' : `${others.length} more problems`} in the details.
            </span>
          )}
        </p>
      )}
      {result.notes.length > 0 && (
        <p className="flex items-center gap-1.5 text-note">
          <TriangleAlert size={16} className="shrink-0" aria-hidden />
          Unusual, please double-check. See the details.
        </p>
      )}
      {result.duplicateOf !== null && (
        <p className="flex items-center gap-1.5 text-quiet">
          <Copy size={14} className="shrink-0" aria-hidden />
          Same as line {result.duplicateOf}
        </p>
      )}
    </div>
  )
}

interface ToggleProps {
  result: CheckResult
  open: boolean
  onToggle: (lineNumber: number) => void
}

export const detailsId = (lineNumber: number) => `details-${lineNumber}`

export function DetailsToggle({ result, open, onToggle }: ToggleProps) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={open ? detailsId(result.lineNumber) : undefined}
      onClick={() => onToggle(result.lineNumber)}
      className="inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-medium whitespace-nowrap text-main transition-colors duration-150 hover:text-main-dark lg:min-h-8"
    >
      {open ? 'Hide details' : 'View details'}
      <span className="sr-only"> for line {result.lineNumber}</span>
      <ChevronDown
        size={16}
        aria-hidden
        className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
      />
    </button>
  )
}
