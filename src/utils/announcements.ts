// The sentences a screen reader speaks after an action. One place keeps them
// short and stops two messages from talking over each other.
import type { Summary } from '../engine/types'
import { summaryText } from './describeResult'
import { formatCount, plural } from './format'

export const announceCheck = (summary: Summary) => `Check finished. ${summaryText(summary).replace(/\.$/, '')}.`

export const announceExample = (summary: Summary, replacedOwnText: boolean) =>
  `${replacedOwnText ? 'Your list was replaced by the example. You can undo this.' : 'Example added.'} ${announceCheck(summary)}`

export const announceClear = (hadOwnText: boolean) =>
  hadOwnText ? 'Your list was cleared. You can undo this.' : 'The box was cleared.'

export const announceShown = (shown: number, total: number) =>
  `Showing ${formatCount(Math.min(shown, total))} of ${formatCount(total)}.`

export const announcePasted = (count: number) => `Pasted. ${plural(count, 'identifier')} in the box.`

export const announceOpened = (date: string, summary: Summary) =>
  `Opened the check from ${date}. ${summaryText(summary).replace(/\.$/, '')}.`

export const announceDeleted = (left: number) => `Check deleted. ${plural(left, 'saved check')} left.`

export const ANNOUNCE = {
  undone: 'Your list is back.',
  outdated: 'The list changed. Press Check identifiers to update the results.',
  copied: 'All results copied.',
  copyFailed: 'Your browser blocked copying. Download the CSV instead.',
  pasteBlocked: 'Your browser blocked pasting. Press Ctrl+V in the box.',
  historyCleared: 'History cleared.',
  download: 'CSV download started.',
}
