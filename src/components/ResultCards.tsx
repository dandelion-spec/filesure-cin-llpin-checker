import { factColumns } from '../utils/describeResult'
import { Expandable } from './Expandable'
import { NumberText } from './NumberText'
import { ResultDetails } from './ResultDetails'
import { arrival, DetailsToggle, FactText, Messages, Status } from './ResultPieces'
import type { ResultsProps } from './ResultsTable'

/** Phone and tablet view: the same content as the table, one card per number. */
export function ResultCards({ results, openLines, onToggle, arriving = false }: ResultsProps) {
  return (
    <ul className="space-y-3">
      {results.map((result, index) => {
        const open = openLines.has(result.lineNumber)
        return (
          <li key={result.lineNumber} {...arrival(arriving, index, 'surface gold-edge px-4 pt-4 pb-1 sm:px-6')}>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <span className="text-sm text-quiet">Line {result.lineNumber}</span>
              <Status valid={result.valid} />
            </div>
            <h3 className="mt-2 mb-1">
              <NumberText result={result} />
            </h3>
            <Messages result={result} />
            {result.kind !== 'unknown' && (
              <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-[0.9375rem] md:grid md:grid-cols-[1fr_1.2fr_1.8fr_0.9fr_1.9fr] md:gap-4 md:space-y-0">
                {factColumns(result).map(({ label, fact, span }) => (
                  <div
                    key={label}
                    style={{ gridColumn: `span ${span}` }}
                    className="grid grid-cols-[min(7.5rem,45%)_minmax(0,1fr)] wrap-anywhere gap-x-3 big-text:grid-cols-1 md:block"
                  >
                    <dt className="text-quiet md:text-[0.8125rem]">{label}</dt>
                    <dd>
                      <FactText fact={fact} />
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-2">
              <DetailsToggle result={result} open={open} onToggle={onToggle} />
            </div>
            <div className="-mx-2 sm:-mx-4">
              <Expandable open={open}>
                <div className="pt-1 pb-2 sm:pb-3">
                  <ResultDetails result={result} heading="h4" />
                </div>
              </Expandable>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
