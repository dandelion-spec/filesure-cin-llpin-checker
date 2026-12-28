import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { isMotionOff } from './motionSetting'

export type View = 'checker' | 'history' | 'accessibility'

/** The part of the address after # chooses the view, so Back and bookmarks work. */
export const VIEW_LINKS: Record<View, string> = {
  checker: '#/',
  history: '#/history',
  accessibility: '#/accessibility',
}

export const VIEW_NAMES: Record<View, string> = {
  checker: 'Checker',
  history: 'History',
  accessibility: 'Accessibility',
}

/** In the order of the menu. A swipe moves one step along this list. */
export const VIEWS = Object.keys(VIEW_LINKS) as View[]

export const viewFromHash = (hash: string): View => VIEWS.find((view) => VIEW_LINKS[view] === hash) ?? 'checker'

/** The view to the left (-1) or right (1), or null at the end. */
export const neighbour = (view: View, step: -1 | 1): View | null => VIEWS[VIEWS.indexOf(view) + step] ?? null

const LATE_MS = 500

/**
 * Changes the page like a slide in a presentation: the new view comes in from
 * its own side of the menu. The browser's View Transitions do the drawing. A
 * browser without them, or a user who wants less motion, gets a plain change.
 */
function slide(from: View, to: View, change: () => void) {
  if (from === to || isMotionOff() || !document.startViewTransition) {
    change()
    return
  }
  document.documentElement.dataset.slide = VIEWS.indexOf(to) > VIEWS.indexOf(from) ? 'next' : 'back'
  let changed = false
  const transition = document.startViewTransition(() => {
    changed = true
    change()
  })
  // On a busy device the slide can be late. Then the page changes without it.
  setTimeout(() => {
    if (!changed) transition.skipTransition()
  }, LATE_MS)
  // A second click cuts the first slide short, which is fine.
  for (const step of [transition.ready, transition.finished, transition.updateCallbackDone]) step.catch(() => {})
}

export function useView(): View {
  const [view, setView] = useState<View>(() =>
    typeof window === 'undefined' ? 'checker' : viewFromHash(window.location.hash),
  )
  const current = useRef(view)

  useEffect(() => {
    const onHashChange = () => {
      const next = viewFromHash(window.location.hash)
      const previous = current.current
      current.current = next
      slide(previous, next, () => flushSync(() => setView(next)))
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return view
}
