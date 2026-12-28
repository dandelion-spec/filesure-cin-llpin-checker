import { useEffect } from 'react'

/** Tells the card under the pointer where the pointer is. CSS draws a soft light there. */
export function usePointerLight() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let frame = 0
    const onMove = (event: PointerEvent) => {
      const card = (event.target as Element).closest?.<HTMLElement>('.surface')
      if (!card || frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const box = card.getBoundingClientRect()
        card.style.setProperty('--light-x', `${event.clientX - box.left}px`)
        card.style.setProperty('--light-y', `${event.clientY - box.top}px`)
      })
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      document.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])
}
