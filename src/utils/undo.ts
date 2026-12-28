/** What "Undo" brings back, and the sentence shown next to it. */
export interface Undo {
  text: string
  message: string
}

/**
 * The way back after the box was cleared or replaced, for the example list as
 * well as for the user's own. Null when the box was empty or did not change.
 */
export function undoFor(previous: string, next: string, message: string): Undo | null {
  return previous.trim() === '' || previous === next ? null : { text: previous, message }
}
