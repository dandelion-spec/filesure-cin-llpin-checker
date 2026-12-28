// Three small charts from the saved checks. They are plain HTML: every bar has
// its number beside it in text, so nothing depends on seeing the bar.
import { CircleCheck, CircleX } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Analytics, Day } from '../history/analytics'
import { percent } from '../history/analytics'
import { formatCount, plural } from '../utils/format'
import { CountUp } from './CountUp'
import { Grow } from './Grow'
import { Reveal } from './Reveal'

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Reveal>
      <section className="surface gold-edge h-full p-4 sm:p-6">
        <h3 className="font-semibold">{title}</h3>
        {children}
      </section>
    </Reveal>
  )
}

interface Share {
  label: string
  count: number
  bar: string
  icon?: ReactNode
}

function Shares({ shares, total }: { shares: Share[]; total: number }) {
  return (
    <ul className="mt-4 space-y-4">
      {shares.map(({ label, count, bar, icon }) => (
        <li key={label}>
          <p className="flex flex-wrap items-center justify-between gap-x-3 text-[0.9375rem]">
            <span className="inline-flex items-center gap-1.5">
              {icon}
              {label}
            </span>{' '}
            <span className="tabular-nums">
              <span className="font-semibold">{formatCount(count)}</span>{' '}
              <span className="text-quiet">({percent(count, total)})</span>
            </span>
          </p>
          <div className="mt-1.5 h-2.5 rounded-sm bg-line" aria-hidden>
            <Grow
              from="left"
              className={`chart-fill h-full rounded-sm ${bar}`}
              style={{ width: `${(count / total) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

const shortDay = (date: Date) => date.toLocaleDateString('en-IN', { weekday: 'short' })
const longDay = (date: Date) => date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
const compact = (count: number) =>
  count < 10_000 ? formatCount(count) : count.toLocaleString('en', { notation: 'compact', maximumFractionDigits: 0 })

function Activity({ days }: { days: Day[] }) {
  const highest = Math.max(...days.map((day) => day.checked))
  if (highest === 0) return <p className="mt-3 text-[0.9375rem] text-quiet">No checks in the last 7 days.</p>
  return (
    <ol className="mt-4 grid grid-cols-7 gap-1 sm:gap-2 big-text:grid-cols-1">
      {days.map(({ date, checked }, index) => (
        <li key={date.getTime()}>
          <span className="sr-only">
            {longDay(date)}: {plural(checked, 'identifier')}
          </span>
          <div
            className="flex flex-col text-center text-[0.8125rem] big-text:flex-row-reverse big-text:justify-between"
            aria-hidden
          >
            <div className="flex h-32 flex-col justify-end border-b border-accent big-text:h-auto big-text:border-0">
              <span className="font-medium tabular-nums">{compact(checked)}</span>
              {checked > 0 && (
                <Grow
                  from="bottom"
                  delay={index * 0.07}
                  className="chart-fill mx-auto mt-1 w-full max-w-9 rounded-t-sm bg-main big-text:hidden"
                  // The tallest bar leaves room for its number.
                  style={{ height: `max(3px, ${(checked / highest) * 78}%)` }}
                />
              )}
            </div>
            <span className="mt-1.5 text-quiet">
              {shortDay(date)}
              <span className="block big-text:inline"> {date.getDate()}</span>
            </span>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function AnalyticsPanel({ analytics }: { analytics: Analytics }) {
  const { checks, checked, valid, invalid, cin, llpin, unknown, days } = analytics
  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      <Card title="Identifiers checked">
        <p className="mt-2 text-4xl font-semibold tracking-[-0.02em]">
          <CountUp value={checked} />
        </p>
        <p className="mt-1 text-[0.9375rem] text-quiet">in {plural(checks, 'saved check')}, repeats included</p>
      </Card>
      <Card title="Last 7 days, identifiers per day">
        <Activity days={days} />
      </Card>
      <Card title="Valid and invalid formats">
        <Shares
          total={checked}
          shares={[
            {
              label: 'Format valid',
              count: valid,
              bar: 'bg-valid',
              icon: <CircleCheck size={16} className="text-valid" aria-hidden />,
            },
            {
              label: 'Invalid format',
              count: invalid,
              bar: 'bg-invalid',
              icon: <CircleX size={16} className="text-invalid" aria-hidden />,
            },
          ]}
        />
      </Card>
      <Card title="CIN and LLPIN">
        <Shares
          total={checked}
          shares={[
            { label: 'CIN (company)', count: cin, bar: 'bg-main' },
            { label: 'LLPIN (LLP)', count: llpin, bar: 'bg-main' },
            { label: 'Neither', count: unknown, bar: 'bg-main' },
          ]}
        />
      </Card>
    </div>
  )
}
