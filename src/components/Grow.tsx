import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { isMotionOff } from '../hooks/motionSetting'

interface GrowProps {
  from: 'left' | 'bottom'
  delay?: number
  className: string
  style: CSSProperties
}

/** A chart bar that grows to its real length when it is first seen. */
export function Grow({ from, delay = 0, className, style }: GrowProps) {
  const axis = from === 'left' ? 'scaleX' : 'scaleY'
  return (
    <motion.div
      className={className}
      style={{ ...style, transformOrigin: from }}
      initial={isMotionOff() ? false : { [axis]: 0 }}
      whileInView={{ [axis]: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: 0.15 + delay, ease: [0.16, 1, 0.3, 1] }}
    />
  )
}
