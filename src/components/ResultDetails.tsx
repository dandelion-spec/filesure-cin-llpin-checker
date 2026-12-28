import { Check, CircleX, Minus, TriangleAlert, X } from 'lucide-react'
import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import type { CheckResult, CinPart } from '../engine/types'
import { checklist, cleanedText, type ChecklistItem } from '../utils/describeResult'
import { shorten } from '../utils/format'
import { detailsId } from './ResultPieces'

/** Under a card heading the sections are one level deeper than in the table. */
type Heading = 'h3' | 'h4'
const HeadingLevel = createContext<Heading>('h3')

/** One labelled section: the title on the left, the content on the right. */
function Row({ title, children }: { title: string; children: ReactNode }) {
  const Title = useContext(HeadingLevel)
  return (
    <section className="grid gap-x-6 gap-y-2 border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0 md:grid-cols-[9rem_minmax(0,1fr)]">
      <Title className="text-sm font-semibold">{title}</Title>
      <div className="text-sm">{children}</div>
    </section>
  )
}

/** One part of a CIN. A row on a phone, a column on a laptop. */
function Part({ part, index }: { part: CinPart; index: number }) {
  const position = part.start === part.end ? `Position ${part.start}` : `Positions ${part.start} to ${part.end}`
  // The digits are already shown large, so repeating them would add nothing.
  const isPlainNumber = /^[0-9]+$/.test(part.text)
  return (
    <li
      style={{ '--i': index } as CSSProperties}
      className={`part grid grid-cols-[5rem_minmax(0,1fr)] gap-x-3 big-text:grid-cols-1 border-l-2 pl-3 lg:block lg:border-t-2 lg:border-l-0 lg:pt-2 lg:pl-0 ${
        part.valid ? 'border-accent' : 'border-invalid'
      }`}
    >
      <span className={`font-mono text-lg font-medium ${part.valid ? '' : 'text-invalid'}`}>
        {part.text}
      </span>
      <div className="pt-0.5">
        <p className="font-medium">{part.label}</p>
        <p className="text-[0.8125rem] text-quiet">{position}</p>
        {part.valid && !isPlainNumber && <p className="mt-1">{part.meaning}</p>}
        {!part.valid && (
          <p className="mt-1 flex items-center gap-1 text-invalid">
            <CircleX size={14} className="shrink-0" aria-hidden /> Problem here
          </p>
        )}
      </div>
    </li>
  )
}

function Breakdown({ result, explainLlpin }: { result: CheckResult; explainLlpin: boolean }) {
  if (result.kind === 'unknown') return null
  if (result.kind === 'llpin') {
    return (
      <Row title="Breakdown">
        <p>An LLPIN is three letters and four digits. They carry no state, year or activity.</p>
        {explainLlpin && result.valid && (
          <p className="mt-1">An LLPIN is a serial number. It does not contain a state or year.</p>
        )}
      </Row>
    )
  }
  if (result.parts.length === 0) {
    return (
      <Row title="Breakdown">
        <p>Not split into parts, because the length is wrong and the parts may have moved.</p>
      </Row>
    )
  }
  return (
    <Row title="Breakdown">
      <ol className="grid gap-3 lg:grid-cols-[0.8fr_1fr_1.2fr_1fr_1.6fr_1.4fr]">
        {result.parts.map((part, index) => (
          <Part key={part.key} part={part} index={index} />
        ))}
      </ol>
    </Row>
  )
}

const OUTCOMES: Record<ChecklistItem['outcome'], { Icon: typeof Check; colour: string }> = {
  passed: { Icon: Check, colour: 'text-valid' },
  failed: { Icon: X, colour: 'text-invalid' },
  skipped: { Icon: Minus, colour: 'text-quiet' },
}

interface DetailsProps {
  result: CheckResult
  heading: Heading
  /** The table shortens State and Year of an LLPIN, so its details say why they are missing. */
  explainLlpin?: boolean
}

/** Everything that is shown only after "View details". */
export function ResultDetails({ result, heading, explainLlpin = false }: DetailsProps) {
  const { errors, notes, changes } = result
  return (
    <HeadingLevel value={heading}>
      <div
        id={detailsId(result.lineNumber)}
        role="group"
        aria-label={`Details for line ${result.lineNumber}`}
        className="rounded-xl bg-soft p-4 md:p-6"
      >
        <Breakdown result={result} explainLlpin={explainLlpin} />
        {errors.length > 0 && (
          <Row title={errors.length === 1 ? 'Problem' : `${errors.length} problems`}>
            <ul className="space-y-1.5 text-invalid">
              {errors.map((error) => (
                <li key={error.code + error.message} className="flex gap-2">
                  <CircleX size={16} className="mt-0.5 shrink-0" aria-hidden />
                  <span>{error.message}</span>
                </li>
              ))}
            </ul>
          </Row>
        )}
        {notes.length > 0 && (
          <Row title="Notes">
            <ul className="space-y-1.5 text-note">
              {notes.map((note) => (
                <li key={note} className="flex gap-2">
                  <TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </Row>
        )}
        <Row title="Cleaning">
          <dl className="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-2 big-text:grid-cols-1 gap-y-1 max-sm:text-[0.8125rem]">
            <dt className="text-quiet">Typed</dt>
            <dd className="font-mono break-all whitespace-pre-wrap">{shorten(result.original, 120)}</dd>
            <dt className="text-quiet">Cleaned</dt>
            <dd className="font-mono break-all">{shorten(cleanedText(result), 120) || '(nothing left)'}</dd>
          </dl>
          {changes.length > 0 && <p className="mt-2">{changes.join(' ')}</p>}
        </Row>
        <Row title="What we checked">
          <ul className="space-y-1">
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
        </Row>
      </div>
    </HeadingLevel>
  )
}
