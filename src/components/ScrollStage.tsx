import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef, type ReactNode } from 'react'
import { useMotionOff } from '../hooks/motionSetting'

/**
 * The checker rises and grows to its full size as it is scrolled into view.
 * It is always visible and usable, whatever the scroll position.
 */
export function ScrollStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const off = useMotionOff()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.35'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 24 })
  const scale = useTransform(smooth, [0, 1], [0.93, 1])
  const y = useTransform(smooth, [0, 1], [48, 0])
  return (
    <div ref={ref}>
      <motion.div style={off ? { scale: 1, y: 0 } : { scale, y }} className="origin-top">
        {children}
      </motion.div>
    </div>
  )
}
