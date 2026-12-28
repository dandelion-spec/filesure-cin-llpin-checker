// One switch for all movement. It is off when the device asks for less motion,
// or when the user pressed "Pause motion". CSS reads it from <html data-motion>.
import { useSyncExternalStore } from 'react'

const KEY = 'cin-llpin-checker:motion-paused'
const REDUCE = '(prefers-reduced-motion: reduce)'
const listeners = new Set<() => void>()
const inBrowser = typeof window !== 'undefined'

let paused = false
try {
  paused = inBrowser && window.localStorage.getItem(KEY) === 'yes'
} catch {
  // No storage: the choice then lasts until the page closes.
}

export const systemReduces = () => inBrowser && window.matchMedia(REDUCE).matches
export const isMotionOff = () => !inBrowser || paused || systemReduces()

function apply() {
  if (inBrowser) document.documentElement.dataset.motion = isMotionOff() ? 'off' : 'on'
  listeners.forEach((listener) => listener())
}

if (inBrowser) {
  window.matchMedia(REDUCE).addEventListener('change', apply)
  apply()
}

export function togglePaused() {
  paused = !paused
  try {
    window.localStorage.setItem(KEY, paused ? 'yes' : 'no')
  } catch {
    // See above.
  }
  apply()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** True when nothing should move. */
export const useMotionOff = () => useSyncExternalStore(subscribe, isMotionOff, () => true)
