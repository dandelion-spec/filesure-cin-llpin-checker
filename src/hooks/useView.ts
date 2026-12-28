import { useSyncExternalStore } from 'react'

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

export const VIEWS = Object.keys(VIEW_LINKS) as View[]

export const viewFromHash = (hash: string): View => VIEWS.find((view) => VIEW_LINKS[view] === hash) ?? 'checker'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export const useView = () =>
  useSyncExternalStore<View>(
    subscribe,
    () => viewFromHash(window.location.hash),
    () => 'checker',
  )
