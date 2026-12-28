import { useEffect, useSyncExternalStore } from 'react'
import { createHistory, HISTORY_KEY, type SavedCheck } from '../history/historyStore'

export const history = createHistory()

const NONE: SavedCheck[] = []

/** The saved checks, kept up to date, also when another tab changes them. */
export function useHistory() {
  const checks = useSyncExternalStore(history.subscribe, history.getChecks, () => NONE)
  const isStored = useSyncExternalStore(history.subscribe, history.getIsStored, () => true)

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === HISTORY_KEY || event.key === null) history.refresh()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return { checks, isStored }
}
