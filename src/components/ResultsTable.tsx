import type { CheckResult, Fact } from '../engine/types'
import { factColumns, type FactColumn } from '../utils/describeResult'
import { Expandable } from './Expandable'
import { NumberText } from './NumberText'
import { ResultDetails } from './ResultDetails'
import { arrival, DetailsToggle, FactText, Messages, Status } from './ResultPieces'

export interface ResultsProps {
  results: CheckResult[]
  openLines: ReadonlySet<number>
  onToggle: (lineNumber: number) => void
  /** True while the results arrive one by one. */
  arriving?: boolean
}

// Widths fit the longest usual answer, so that a row stays on one line. Only from
// 1240 px is there room for "Not in LLPIN" under Year; below that it takes two.
const COLUMNS: [label: string, width: string][] = [
  ['Line', 'w-[4rem]'],
  ['Number', 'w-[14.125rem]'],
  ['Result', 'w-[9rem]'],
  ['Entity', 'w-[5rem]'],
  ['Listing', 'w-[7.625rem]'],
  ['State', 'w-auto'],
  ['Year', 'w-[5.125rem] min-[77.5rem]:w-[6.375rem]'],
  ['Company type', 'w-[11.625rem]'],
]

/** Here State and Year of an LLPIN each get their own cell, under their own heading. */
function tableColumns(result: CheckResult): FactColumn[] {
  return factColumns(result).flatMap((column) =>
    column.fact.status === 'not-contained'
      ? Array.from({ length: column.span }, (_, i) => ({ ...column, label: `${column.label} ${i + 1}`, span: 1 }))
      : [column],
  )
}

/** The full answer is too long for the Year column, so only screen readers get it. */
function TableFact({ fact }: { fact: Fact }) {
  if (fact.status !== 'not-contained') return <FactText fact={fact} />
  return (
    <span className="text-quiet">
      <span aria-hidden>Not in LLPIN</span>
      <span className="sr-only">{fact.text}</span>
    </span>
  )
}

/**
 * Laptop view. Each number is one card made of table rows: the answers, one line
 * that explains the result, and the details when they are open. It stays a real
 * table, so the columns line up and screen readers can move by cell.
 */
export function ResultsTable({ results, openLines, onToggle, arriving = false }: ResultsProps) {
  return (
    <table className="w-full table-fixed border-separate border-spacing-0 text-left text-[0.9375rem]">
      <caption className="sr-only">
        Each number has a row with its answers, then a row with its message.
      </caption>
      <thead className="text-[0.8125rem] text-quiet">
        <tr>
          {COLUMNS.map(([label, width]) => (
            <th key={label} scope="col" className={`${width} pt-1 pr-4 font-medium first:pl-6`}>
              {label}
            </th>
          ))}
          <th scope="col" className="w-[7.75rem]">
            <span className="sr-only">Details</span>
          </th>
        </tr>
      </thead>
      {results.map((result, index) => {
        const open = openLines.has(result.lineNumber)
        return (
          <tbody key={result.lineNumber} {...arrival(arriving, index, 'row-card')}>
            <tr className="*:pt-4 *:pr-4 *:align-baseline">
              <td rowSpan={2} className="pl-6 text-quiet tabular-nums">{result.lineNumber}</td>
              <th scope="row" className="font-normal">
                <NumberText result={result} />
              </th>
              <td>
                <Status valid={result.valid} />
              </td>
              {tableColumns(result).map(({ label, fact, span }) => (
                <td key={label} colSpan={span}>
                  <TableFact fact={fact} />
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
                <ResultDetails result={result} heading="h3" explainLlpin />
              </div>
            </Expandable>
          </tbody>
        )
      })}
    </table>
  )
}
