export interface Announcement {
  /** Goes up by one each time, so that the same words are spoken again. */
  id: number
  text: string
}

/**
 * The only live region on the page. It is always there but not visible.
 * role="status" is polite: a screen reader finishes its sentence first.
 */
export function Announcer({ announcement }: { announcement: Announcement }) {
  // Some screen readers skip a message that is identical to the last one. A
  // silent space on every second message makes a repeated check audible.
  const { id, text } = announcement
  const spoken = id % 2 === 0 ? text : `${text}\u00A0`
  return (
    <p role="status" className="sr-only">
      <span key={id}>{spoken}</span>
    </p>
  )
}
