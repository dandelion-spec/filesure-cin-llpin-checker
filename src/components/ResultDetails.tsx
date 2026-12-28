import { Check, CircleX, Minus, X } from 'lucide-react'
import type { ReactNode } from 'react'
import type { CheckResult, CinPart } from '../engine/types'
import { checklist, type ChecklistItem } from '../utils/describeResult'
import { shorten } from '../utils/format'
import { detailsId } from './ResultPieces'

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      {children}
    </section>
  )
}

/** One labelled part. A row on a phone, a column on a laptop. */
function Part({ part }: { part: CinPart }) {
  const position = part.start === part.end ? `Position ${part.start}` : `Positions ${part.start} to ${part.end}`
  // The digits are already shown large, so repeating them would add nothing.
  const isPlainNumber = /^[0-9]+$/.test(part.text)
  return (
    <li
      className={`flex gap-4 border-l-2 py-1.5 pl-3 lg:flex-col lg:gap-1 lg:border-t-2 lg:border-l-0 lg:py-3 lg:pl-0 ${
        part.valid ? 'border-main' : 'border-invalid'
      }`}
    >
      <span
        className={`w-20 shrink-0 font-mono text-lg font-medium break-all lg:w-auto ${
          part.valid ? 'text-ink' : 'text-invalid'
        }`}
      >
        {part.text}
      </span>
      <span className="text-sm">
        <span className="block font-medium">{part.label}</span>
        <span className="block text-[13px] text-quiet">{position}</span>
        {part.valid && !isPlainNumber && <span className="mt-1 block">{part.meaning}</span>}
        {!part.valid && (
          <span className="mt-1 flex items-center gap-1 text-invalid">
            <CircleX size={14} aria-hidden /> Problem here
          </span>
        )}
      </span>
    </li>
  )
}

function Parts({ result }: { result: CheckResult }) {
  if (result.parts.length > 0) {
    return (
      <Block title="The number in six parts">
        <ol className="grid gap-y-2 lg:grid-cols-[1fr_1.1fr_1.2fr_0.8fr_1.4fr_1.4fr] lg:gap-x-3">
          {result.parts.map((part) => (
            <Part key={part.key} part={part} />
          ))}
        </ol>
      </Block>
    )
  }
  if (result.kind === 'cin') {
    return (
      <Block title="The number in six parts">
        <p className="text-sm text-quiet">
          Not split, because the length is wrong and the parts may have moved.
        </p>
      </Block>
    )
  }
  if (result.kind === 'llpin') {
    return (
      <Block title="What an LLPIN contains">
        <p className="text-sm text-quiet">
          Three letters and four digits. They carry no state, year or activity.
        </p>
      </Block>
    )
  }
  return null
}

const OUTCOMES: Record<ChecklistItem['outcome'], { Icon: typeof Check; colour: string }> = {
  passed: { Icon: Check, colour: 'text-valid' },
  failed: { Icon: X, colour: 'text-invalid' },
  skipped: { Icon: Minus, colour: 'text-quiet' },
}

/** Everything that is shown only after "View details". */
export function ResultDetails({ result }: { result: CheckResult }) {
  const remarks = [...result.notes, ...result.changes]
  return (
    <div id={detailsId(result.lineNumber)} className="animate-reveal space-y-6">
      <Parts result={result} />
      <div className="grid gap-6 lg:grid-cols-3">
        {/* A single error is already shown above, next to the number. */}
        {result.errors.length > 1 && (
          <Block title={`All ${result.errors.length} problems`}>
            <ul className="space-y-2 text-sm text-invalid">
              {result.errors.map((error) => (
                <li key={error.code + error.message} className="flex gap-2">
                  <CircleX size={16} className="mt-0.5 shrink-0" aria-hidden />
                  <span>{error.message}</span>
                </li>
              ))}
            </ul>
          </Block>
        )}
        {remarks.length > 0 && (
          <Block title="Notes">
            <ul className="space-y-2 text-sm">
              {result.notes.map((note) => (
                <li key={note} className="rounded-md bg-note-pale px-2 py-1 text-note">{note}</li>
              ))}
              {result.changes.map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          </Block>
        )}
        <Block title="Text we read">
          <dl className="space-y-2 text-sm">
            {[
              ['As you typed it', result.original],
              ['After cleaning', result.cleaned || '(nothing left)'],
            ].map(([label, text]) => (
              <div key={label}>
                <dt className="text-[13px] text-quiet">{label}</dt>
                <dd className="font-mono break-all whitespace-pre-wrap">{shorten(text!, 120)}</dd>
              </div>
            ))}
          </dl>
        </Block>
        <Block title="What we checked">
          <ul className="space-y-1 text-sm">
            {checklist(result).map(({ label, outcome, text }) => {
              const { Icon, colour } = OUTCOMES[outcome]
              return (
                <li key={label} className="flex gap-2">
                  <Icon size={16} className={`mt-0.5 shrink-0 ${colour}`} aria-hidden />
                  <span>
                    {label}: {text}
                  </span>
                </li>
              )
            })}
          </ul>
        </Block>
      </div>
    </div>
  )
}
