import type { CheckReport, CheckResult } from '../engine/types'
import { factColumns, factText, summaryText } from './describeResult'
import { shorten } from './format'

function describe(result: CheckResult): string {
  const { errors, notes, kind, valid, duplicateOf } = result
  return [
    `Line ${result.lineNumber}: ${shorten(result.display, 120)}`,
    valid ? 'Format valid' : 'Invalid format',
    ...errors.map((error) => `Problem: ${error.message}`),
    ...(kind === 'unknown' ? [] : factColumns(result).map(({ label, fact }) => `${label}: ${factText(fact)}`)),
    ...notes.map((note) => `Note: ${note}`),
    ...(duplicateOf === null ? [] : [`Same as line ${duplicateOf}`]),
  ].join('\n')
}

/** All results as plain text, ready to paste into an email or a document. */
export function toPlainText({ results, summary }: CheckReport): string {
  return [
    `CIN & LLPIN Checker\n${summaryText(summary)}\nOnly the format was checked, not MCA records.`,
    ...results.map(describe),
  ].join('\n\n')
}

/** The older way to copy, for browsers or pages where the clipboard is blocked. */
function copyWithSelection(text: string): boolean {
  if (typeof document === 'undefined') return false
  const active = document.activeElement
  const area = document.createElement('textarea')
  area.value = text
  area.readOnly = true
  area.style.cssText = 'position:fixed;top:0;opacity:0'
  document.body.append(area)
  area.select()
  let copied = false
  try {
    copied = document.execCommand('copy')
  } catch {
    // Blocked as well. The caller tells the user.
  }
  area.remove()
  if (active instanceof HTMLElement) active.focus({ preventScroll: true })
  return copied
}

/** True when the text really reached the clipboard. */
export async function copyText(
  text: string,
  clipboard: Pick<Clipboard, 'writeText'> | undefined = globalThis.navigator?.clipboard,
  fallback: (text: string) => boolean = copyWithSelection,
): Promise<boolean> {
  try {
    if (clipboard) {
      await clipboard.writeText(text)
      return true
    }
  } catch {
    // The browser said no, so try the older way.
  }
  return fallback(text)
}
