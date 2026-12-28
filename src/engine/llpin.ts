import { isDigit, isLetter, suggestion, toCharacters } from './characters'
import { known, notApplicable, notInLlpin } from './facts'
import type { Check, CheckError } from './types'

const LLPIN_LENGTH = 7

/** Checks a cleaned LLPIN: three letters, then four digits. */
export function checkLlpin(cleaned: string): Check {
  return {
    errors: findErrors(toCharacters(cleaned)),
    notes: [],
    // An LLPIN is a serial number. It carries no state, year or listing.
    facts: {
      entity: known('LLP'),
      listing: notApplicable,
      state: notInLlpin,
      year: notInLlpin,
      companyType: notApplicable,
    },
    parts: [],
  }
}

function findErrors(chars: string[]): CheckError[] {
  if (chars.length !== LLPIN_LENGTH) {
    return [
      {
        code: 'WRONG_LENGTH',
        message: `This has ${chars.length} characters, not counting a hyphen. An LLPIN needs 7: three letters and four digits, such as AAA-1234.`,
      },
    ]
  }
  // detectType() already made sure that the first three are letters.
  return chars.slice(3).flatMap((char, i): CheckError[] => {
    if (isDigit(char)) return []
    const shown = isLetter(char) ? char : `"${char}"`
    return [
      {
        code: 'BAD_LLPIN_DIGIT',
        message: `${shown} is where a digit belongs (character ${i + 4}, not counting the hyphen).${suggestion(char, 'digit')}`,
        positions: [i + 4],
      },
    ]
  })
}
