import { useEffect, useRef } from 'react'
import { isMotionOff } from '../hooks/motionSetting'
import { formatCount } from '../utils/format'

const COUNT_MS = 700

/** A number that counts up to its value once. React always holds the final value. */
export function CountUp({ value, play = true }: { value: number; play?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const node = ref.current
    if (!node || !play || value === 0 || isMotionOff()) return
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const done = Math.min(1, Math.max(0, now - start) / COUNT_MS)
      node.textContent = formatCount(Math.round(value * (1 - (1 - done) ** 3)))
      if (done < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(frame)
      node.textContent = formatCount(value)
    }
  }, [value, play])
  return <span ref={ref}>{formatCount(value)}</span>
}
