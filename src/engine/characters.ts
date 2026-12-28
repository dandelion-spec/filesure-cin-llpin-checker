// Small helpers that look at single characters and describe them in words.

export const isDigit = (char: string) => /^[0-9]$/.test(char)
export const isLetter = (char: string) => /^[A-Z]$/.test(char)

/** Splits into whole characters, so that an emoji counts as one. */
export const toCharacters = (text: string) => Array.from(text)

/** Pairs people often mix up. We only suggest them, we never apply them. */
const DIGIT_FOR_LETTER: Readonly<Record<string, string>> = { O: '0', I: '1', L: '1', Z: '2', S: '5', B: '8' }
const LETTER_FOR_DIGIT: Readonly<Record<string, string>> = { '0': 'O', '1': 'I', '2': 'Z', '5': 'S', '8': 'B' }

type Expected = 'digit' | 'letter'

export function suggestion(char: string, expected: Expected): string {
  const lookAlikes = expected === 'digit' ? DIGIT_FOR_LETTER : LETTER_FOR_DIGIT
  return Object.hasOwn(lookAlikes, char) ? ` Did you mean ${lookAlikes[char]}?` : ''
}

export function describe(char: string): string {
  if (isLetter(char)) return `the letter ${char}`
  if (isDigit(char)) return `the digit ${char}`
  return `"${char}"`
}

/** Positions (counting from 1) of the characters that are not what we expect. */
export function wrongPositions(text: string, start: number, expected: Expected): number[] {
  const isRight = expected === 'digit' ? isDigit : isLetter
  return toCharacters(text).flatMap((char, i) => (isRight(char) ? [] : [start + i]))
}

/** Explains wrong characters, for example "Position 6 is the letter O, ...". */
export function explainWrong(
  text: string,
  start: number,
  expected: Expected,
  partName: string,
): string {
  const chars = toCharacters(text)
  const positions = wrongPositions(text, start, expected)
  if (positions.length > 2) {
    return `The ${partName} must be ${chars.length} ${expected}s, but positions ${positions.join(', ')} are not ${expected}s.`
  }
  return positions
    .map((position) => {
      const char = chars[position - start]!
      return `Position ${position} is ${describe(char)}, but a ${expected} belongs there.${suggestion(char, expected)}`
    })
    .join(' ')
}
