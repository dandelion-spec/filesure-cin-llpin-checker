import type { CheckResult } from '../engine/types'
import { shorten } from '../utils/format'

/** Splits text into runs, so that neighbouring faulty characters share one mark. */
function runs(text: string, wrong: ReadonlySet<number>) {
  const result: { text: string; isWrong: boolean }[] = []
  Array.from(text).forEach((char, i) => {
    const isWrong = wrong.has(i + 1)
    const last = result.at(-1)
    if (last?.isWrong === isWrong) last.text += char
    else result.push({ text: char, isWrong })
  })
  return result
}

/** The number in fixed-width letters, with the faulty characters of a CIN marked. */
export function NumberText({ result }: { result: CheckResult }) {
  const wrong = new Set(result.kind === 'cin' ? result.errors.flatMap((e) => e.positions ?? []) : [])
  return (
    <span className="font-mono text-base font-medium break-all">
      {runs(shorten(result.display, 42), wrong).map((run, i) =>
        run.isWrong ? (
          <mark
            key={i}
            className="wrong-mark rounded-sm text-invalid"
          >
            {run.text}
          </mark>
        ) : (
          run.text
        ),
      )}
    </span>
  )
}
