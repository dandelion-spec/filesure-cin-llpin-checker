import { factColumns } from '../utils/describeResult'
import { NumberText } from './NumberText'
import { ResultDetails } from './ResultDetails'
import { DetailsToggle, FactText, hasMessages, Messages, Status } from './ResultPieces'
import type { ResultsProps } from './ResultsTable'

/** Phone and tablet view: the same content as the table, one card per number. */
export function ResultCards({ results, openLines, onToggle }: ResultsProps) {
  return (
    <ul className="space-y-4">
      {results.map((result) => {
        const open = openLines.has(result.lineNumber)
        return (
          <li key={result.lineNumber} className="rounded-xl border border-line bg-white p-4 pb-2">
            <div className="space-y-3">
              <div>
                <p className="text-[13px] text-quiet">Line {result.lineNumber}</p>
                <NumberText result={result} />
              </div>
              <Status valid={result.valid} />
              {hasMessages(result) && <Messages result={result} />}
              {result.kind !== 'unknown' && (
                <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-2 gap-y-1.5 text-[15px] md:grid-cols-[8rem_minmax(0,1fr)_8rem_minmax(0,1fr)]">
                  {factColumns(result).map(({ label, fact }) => (
                    <div key={label} className="contents">
                      <dt className="text-quiet">{label}</dt>
                      <dd>
                        <FactText fact={fact} />
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            <div className="mt-2">
              <DetailsToggle result={result} open={open} onToggle={onToggle} />
            </div>
            {open && (
              <div className="mt-2 border-t border-line pt-4 pb-3">
                <ResultDetails result={result} />
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
