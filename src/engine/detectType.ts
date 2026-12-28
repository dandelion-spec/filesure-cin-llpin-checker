import { toCharacters } from './characters'
import type { IdentifierKind } from './types'

/** Decides what the cleaned text was meant to be. The order matters. */
export function detectType(cleaned: string): IdentifierKind {
  const length = toCharacters(cleaned).length

  if (/^[A-Z]{3}[0-9]{4}$/.test(cleaned)) return 'llpin'
  // A faulty LLPIN, such as AAA12B4 or AAA123.
  if (length >= 6 && length <= 8 && /^[A-Z]{3}/.test(cleaned) && /[0-9]/.test(cleaned)) return 'llpin'
  if (/^[LU][0-9]/.test(cleaned)) return 'cin'
  if (length >= 18 && length <= 24) return 'cin'
  return 'unknown'
}
