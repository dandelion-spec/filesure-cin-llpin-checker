import type { CheckResult } from '../engine/types'
import { shorten } from '../utils/format'

/** The number in fixed-width letters, with the faulty characters of a CIN marked. */
export function NumberText({ result }: { result: CheckResult }) {
  const wrong = new Set(result.kind === 'cin' ? result.errors.flatMap((e) => e.positions ?? []) : [])
  const text = shorten(result.display, 42)
  return (
    <span className="font-mono text-[15px] font-medium break-all">
      {wrong.size === 0
        ? text
        : Array.from(text).map((char, i) =>
            wrong.has(i + 1) ? (
              <mark
                key={i}
                className="bg-invalid-pale text-invalid underline decoration-2 underline-offset-4"
              >
                {char}
              </mark>
            ) : (
              char
            ),
          )}
    </span>
  )
}
