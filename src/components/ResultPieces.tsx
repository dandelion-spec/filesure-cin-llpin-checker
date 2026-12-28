// Small pieces shared by the table and the phone cards, so both say the same.
import { ChevronDown, CircleCheck, CircleX, Copy, TriangleAlert } from 'lucide-react'
import type { CheckResult, Fact } from '../engine/types'
import { trimLine } from '../engine/inputProcessor'
import { factText } from '../utils/describeResult'
import { shorten } from '../utils/format'

export function Status({ valid }: { valid: boolean }) {
  const Icon = valid ? CircleCheck : CircleX
  return (
    <span
      className={`inline-flex items-baseline gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-medium whitespace-nowrap ${
        valid ? 'bg-valid-pale text-valid' : 'bg-invalid-pale text-invalid'
      }`}
    >
      <Icon size={16} className="self-center" aria-hidden />
      {valid ? 'Format valid' : 'Invalid format'}
    </span>
  )
}

const FACT_COLOURS: Record<Fact['status'], string> = {
  known: '',
  unconfirmed: '',
  faulty: 'text-invalid',
  'not-contained': 'text-quiet',
  'not-applicable': 'text-quiet',
  unreadable: 'text-quiet',
}

export function FactText({ fact }: { fact: Fact }) {
  return <span className={FACT_COLOURS[fact.status]}>{factText(fact)}</span>
}

/**
 * The line under every number. A valid number gets the MCA reminder, an
 * invalid one gets its main error. Notes and duplicates follow.
 */
export function Messages({ result }: { result: CheckResult }) {
  const [main, ...others] = result.errors
  const typed = trimLine(result.original)
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
      {main ? (
        <p className="text-invalid">
          {main.message}
          {others.length > 0 && (
            <span className="text-quiet">
              {' '}
              {others.length === 1 ? '1 more problem' : `${others.length} more problems`} in the details.
            </span>
          )}
        </p>
      ) : (
        <p className="text-quiet">Not checked against MCA records</p>
      )}
      {typed !== result.display && (
        <p className="text-quiet">
          Typed as <span className="font-mono break-all">{shorten(typed, 42)}</span>
        </p>
      )}
      {result.notes.length > 0 && (
        <p className="flex items-center gap-1.5 text-note">
          <TriangleAlert size={14} className="shrink-0" aria-hidden />
          Unusual, please double-check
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
export const toggleId = (lineNumber: number) => `toggle-${lineNumber}`

export function DetailsToggle({ result, open, onToggle }: ToggleProps) {
  return (
    <button
      type="button"
      id={toggleId(result.lineNumber)}
      aria-expanded={open}
      aria-controls={open ? detailsId(result.lineNumber) : undefined}
      onClick={() => onToggle(result.lineNumber)}
      className="inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-medium whitespace-nowrap text-main transition-colors duration-150 hover:text-main-dark min-[75rem]:min-h-6"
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
