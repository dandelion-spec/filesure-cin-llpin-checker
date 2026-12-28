import { useEffect, type RefObject } from 'react'
import { isMotionOff } from './motionSetting'
import { neighbour, VIEW_LINKS, type View } from './useView'

const DECIDE_PX = 12
/** Phones use the edge of the screen for their own "back" gesture. */
const EDGE_PX = 24

/** Not a card, a control or a piece of text. */
const isEmptySpace = (target: Element) =>
  !target.closest('.surface, table, ul, a, button, h1, h2, h3, p')

/**
 * Drag the page sideways to change the view. By finger it works anywhere except
 * in the text box. By mouse it works on the empty background, so that text can
 * still be selected.
 */
export function useSwipe(mainRef: RefObject<HTMLElement | null>, view: View) {
  useEffect(() => {
    const main = mainRef.current
    if (!main) return
    let start: { id: number; x: number; y: number } | null = null
    let dragging = false

    const settle = (from: number) => {
      main.style.translate = ''
      main.classList.remove('is-grabbed')
      if (from !== 0 && !isMotionOff()) {
        main.animate([{ translate: `${from}px` }, { translate: '0px' }], {
          duration: 350,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        })
      }
    }

    function onDown(event: PointerEvent) {
      const target = event.target as Element
      const byMouse = event.pointerType === 'mouse'
      if (!event.isPrimary || event.button !== 0 || target.closest('textarea, dialog')) return
      if (byMouse ? !isEmptySpace(target) : event.clientX < EDGE_PX || event.clientX > innerWidth - EDGE_PX) return
      if (!byMouse && !window.getSelection()?.isCollapsed) return
      if (byMouse) event.preventDefault()
      start = { id: event.pointerId, x: event.clientX, y: event.clientY }
    }

    function offset(event: PointerEvent): number {
      const dx = event.clientX - start!.x
      // Nothing on that side: the page gives a little, then springs back.
      return neighbour(view, dx < 0 ? 1 : -1) ? dx : dx * 0.2
    }

    function onMove(event: PointerEvent) {
      if (!start || event.pointerId !== start.id) return
      const dx = Math.abs(event.clientX - start.x)
      const dy = Math.abs(event.clientY - start.y)
      if (!dragging) {
        if (dy > DECIDE_PX && dy >= dx) start = null
        if (!start || dx < DECIDE_PX || dx < dy * 1.5) return
        dragging = true
        main!.setPointerCapture(event.pointerId)
        main!.classList.add('is-grabbed')
      }
      if (!isMotionOff()) main!.style.translate = `${offset(event)}px`
    }

    function onUp(event: PointerEvent) {
      if (!start || event.pointerId !== start.id) return
      const wasDragging = dragging
      const dx = event.clientX - start.x
      const shown = isMotionOff() ? 0 : offset(event)
      const next = neighbour(view, dx < 0 ? 1 : -1)
      start = null
      dragging = false
      if (!wasDragging) return
      // The finger may end on a button. That was a swipe, not a press.
      const stopClick = (click: Event) => {
        click.preventDefault()
        click.stopPropagation()
      }
      window.addEventListener('click', stopClick, { capture: true, once: true })
      setTimeout(() => window.removeEventListener('click', stopClick, true), 50)

      if (event.type === 'pointerup' && next && Math.abs(dx) > Math.min(120, innerWidth * 0.22)) {
        // The slide starts from where the page was let go.
        window.addEventListener('hashchange', () => requestAnimationFrame(() => settle(0)), { once: true })
        window.location.hash = VIEW_LINKS[next]
      } else {
        settle(shown)
      }
    }

    main.addEventListener('pointerdown', onDown)
    main.addEventListener('pointermove', onMove)
    main.addEventListener('pointerup', onUp)
    main.addEventListener('pointercancel', onUp)
    return () => {
      main.removeEventListener('pointerdown', onDown)
      main.removeEventListener('pointermove', onMove)
      main.removeEventListener('pointerup', onUp)
      main.removeEventListener('pointercancel', onUp)
    }
  }, [mainRef, view])
}
