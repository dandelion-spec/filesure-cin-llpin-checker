export const formatCount = (count: number) => count.toLocaleString('en-IN')

/** 1 line, 2 lines */
export const plural = (count: number, word: string) =>
  `${formatCount(count)} ${word}${count === 1 ? '' : 's'}`

/** 28 Dec 2026, 6:26 pm */
export const formatDateTime = (time: number) =>
  new Date(time).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

/** Shortens very long text for the screen only. The result object keeps it all. */
export function shorten(text: string, max: number): string {
  const chars = Array.from(text)
  return chars.length > max ? `${chars.slice(0, max - 1).join('')}…` : text
}
