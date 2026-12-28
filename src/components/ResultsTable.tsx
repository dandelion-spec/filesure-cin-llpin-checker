import type { CheckResult } from '../engine/types'
import { factColumns } from '../utils/describeResult'
import { Expandable } from './Expandable'
import { NumberText } from './NumberText'
import { ResultDetails } from './ResultDetails'
import { DetailsToggle, FactText, Messages, Status } from './ResultPieces'

export interface ResultsProps {
  results: CheckResult[]
  openLines: ReadonlySet<number>
  onToggle: (lineNumber: number) => void
}

// Widths fit the longest usual answer, so that a row stays on one line.
const COLUMNS: [label: string, width: string][] = [
  ['Line', 'w-[4rem]'],
  ['Number', 'w-[13.625rem]'],
  ['Result', 'w-[9rem]'],
  ['Entity', 'w-[5rem]'],
  ['Listing', 'w-[7.625rem]'],
  ['State', 'w-auto'],
  ['Year', 'w-[5.625rem]'],
  ['Company type', 'w-[11.625rem]'],
]

/**
 * Laptop view. Each number is a group of rows: the answers, one line that
 * explains the result, and the details when they are open.
 */
export function ResultsTable({ results, openLines, onToggle }: ResultsProps) {
  return (
    <table className="w-full table-fixed text-left text-[0.9375rem]">
      <caption className="sr-only">
        Each number has a row with its answers, then a row with its message.
      </caption>
      <thead className="border-y border-line bg-page text-[0.8125rem] text-quiet">
        <tr>
          {COLUMNS.map(([label, width]) => (
            <th key={label} scope="col" className={`${width} py-2.5 pr-4 font-medium first:pl-6`}>
              {label}
            </th>
          ))}
          <th scope="col" className="w-[7.75rem]">
            <span className="sr-only">Details</span>
          </th>
        </tr>
      </thead>
      {results.map((result) => {
        const open = openLines.has(result.lineNumber)
        return (
          <tbody key={result.lineNumber} className="border-t border-line transition-colors duration-150 first-of-type:border-t-0 hover:bg-page/60">
            <tr className="*:pt-4 *:pr-4 *:align-baseline">
              <td rowSpan={2} className="pl-6 text-quiet tabular-nums">{result.lineNumber}</td>
              <th scope="row" className="font-normal">
                <NumberText result={result} />
              </th>
              <td>
                <Status valid={result.valid} />
              </td>
              {factColumns(result).map(({ label, fact, span }) => (
                <td key={label} colSpan={span}>
                  <FactText fact={fact} />
                </td>
              ))}
              <td className="!pr-6 text-right">
                <DetailsToggle result={result} open={open} onToggle={onToggle} />
              </td>
            </tr>
            <tr>
              <td colSpan={8} className="pt-1 pr-6 pb-4">
                <Messages result={result} />
              </td>
            </tr>
            <Expandable open={open} row>
              <div className="px-6 pb-6">
                <ResultDetails result={result} heading="h3" />
              </div>
            </Expandable>
          </tbody>
        )
      })}
    </table>
  )
}
