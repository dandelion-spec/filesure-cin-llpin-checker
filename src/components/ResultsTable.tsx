import type { CheckResult } from '../engine/types'
import { factColumns } from '../utils/describeResult'
import { NumberText } from './NumberText'
import { ResultDetails } from './ResultDetails'
import { DetailsToggle, FactText, hasMessages, Messages, Status } from './ResultPieces'

export interface ResultsProps {
  results: CheckResult[]
  openLines: ReadonlySet<number>
  onToggle: (lineNumber: number) => void
}

const COLUMNS: [label: string, width: string][] = [
  ['Line', 'w-[5%]'],
  ['Number', 'w-[18.5%]'],
  ['Result', 'w-[18%]'],
  ['Company or LLP', 'w-[8.5%]'],
  ['Listing', 'w-[8%]'],
  ['State', 'w-[12.5%]'],
  ['Year', 'w-[7%]'],
  ['Company type', 'w-[12%]'],
]

/** Laptop view. Each number is a group of rows: answers, messages, details. */
export function ResultsTable({ results, openLines, onToggle }: ResultsProps) {
  return (
    <table className="w-full table-fixed rounded-xl border border-line bg-white text-left text-[15px] [border-collapse:separate] [border-spacing:0]">
      <thead>
        <tr className="align-bottom text-[13px] text-quiet">
          {COLUMNS.map(([label, width]) => (
            <th key={label} scope="col" className={`${width} py-3 pr-3 font-medium first:pl-6`}>
              {label}
            </th>
          ))}
          <th scope="col" className="w-[10.5%] py-3 pr-6">
            <span className="sr-only">Details</span>
          </th>
        </tr>
      </thead>
      {results.map((result) => {
        const open = openLines.has(result.lineNumber)
        return (
          <tbody key={result.lineNumber}>
            <tr className="align-top *:border-t *:border-line *:pt-4 *:pr-3 *:pb-3">
              <td className="pl-6 text-quiet tabular-nums">{result.lineNumber}</td>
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
              <td className="!pt-2.5 !pr-6 text-right">
                <DetailsToggle result={result} open={open} onToggle={onToggle} />
              </td>
            </tr>
            {hasMessages(result) && (
              <tr>
                <td />
                <td colSpan={8} className="pr-6 pb-4">
                  <Messages result={result} />
                </td>
              </tr>
            )}
            {open && (
              <tr>
                <td />
                <td colSpan={8} className="pr-6 pt-2 pb-8">
                  <ResultDetails result={result} />
                </td>
              </tr>
            )}
          </tbody>
        )
      })}
    </table>
  )
}
