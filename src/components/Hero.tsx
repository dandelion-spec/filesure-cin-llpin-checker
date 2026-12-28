import { ArrowDown } from 'lucide-react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { useEffect, useState } from 'react'
import { checkIdentifiers } from '../engine/checkIdentifiers'
import type { CinPart } from '../engine/types'
import { isMotionOff, useMotionOff } from '../hooks/motionSetting'

const SAMPLE = 'L17110MH1973PLC019786'
const PARTS = checkIdentifiers(SAMPLE, new Date().getFullYear()).results[0]?.parts ?? []

const TYPE_FROM_MS = 750
const TYPE_MS = 34
const SPLIT_MS = TYPE_FROM_MS + SAMPLE.length * TYPE_MS + 260

const EASE = [0.16, 1, 0.3, 1] as const
const rise = (delay: number) => ({
  initial: isMotionOff() ? (false as const) : { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
})

interface TilesProps {
  /** How many letters have been typed. */
  typed: number
  /** False while it is still one number, true when the parts stand apart. */
  split: boolean
}

function Tile({ part, index, typed, split }: TilesProps & { part: CinPart; index: number }) {
  const isPlainNumber = /^[0-9]+$/.test(part.text)
  return (
    <motion.li
      layout="position"
      transition={{ layout: { type: 'spring', stiffness: 210, damping: 22, delay: index * 0.035 } }}
      className={split ? 'hero-tile' : ''}
      style={{ '--i': index } as React.CSSProperties}
    >
      <span className="font-mono text-lg font-medium sm:text-[1.375rem]">
        {Array.from(part.text).map((char, i) => (
          <span key={i} className={part.start + i <= typed ? '' : 'opacity-0'}>
            {char}
          </span>
        ))}
      </span>
      {split && (
        <motion.span
          className="block text-[0.8125rem] leading-snug"
          initial={isMotionOff() ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 + index * 0.09, duration: 0.4, ease: EASE }}
        >
          <span className="block font-medium">{part.label}</span>
          <span className="block text-quiet">
            {isPlainNumber ? `Positions ${part.start} to ${part.end}` : part.meaning}
          </span>
        </motion.span>
      )}
    </motion.li>
  )
}

const tilesClass = (split: boolean) =>
  `[grid-area:1/1] ${
    split
      ? 'grid grid-cols-2 gap-2 min-[23rem]:grid-cols-3 lg:grid-cols-6 lg:gap-3'
      : 'flex items-center justify-center'
  }`

/** The sample number types itself, then comes apart into the pieces that the engine found. */
function LivingNumber() {
  const [typed, setTyped] = useState(() => (isMotionOff() ? SAMPLE.length : 0))
  const [split, setSplit] = useState(isMotionOff)
  const motionOff = useMotionOff()

  useEffect(() => {
    if (split) return
    if (motionOff) {
      setTyped(SAMPLE.length)
      setSplit(true)
      return
    }
    const start = performance.now()
    const timer = setInterval(() => {
      const passed = performance.now() - start
      setTyped(Math.min(SAMPLE.length, Math.max(0, Math.floor((passed - TYPE_FROM_MS) / TYPE_MS))))
      if (passed > SPLIT_MS) {
        setTyped(SAMPLE.length)
        setSplit(true)
        clearInterval(timer)
      }
    }, TYPE_MS)
    return () => clearInterval(timer)
  }, [split, motionOff])

  // The row leans a little towards the pointer.
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const spring = { stiffness: 120, damping: 18 }
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-7, 7]), spring)
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), spring)

  return (
    <figure
      className="mx-auto mt-8 max-w-[60rem] perspective-[60rem]"
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse' || motionOff) return
        const box = event.currentTarget.getBoundingClientRect()
        x.set((event.clientX - box.left) / box.width - 0.5)
        y.set((event.clientY - box.top) / box.height - 0.5)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      <figcaption className="mb-2 text-center text-sm text-quiet">
        Sample number<span className="sr-only"> {SAMPLE}, split into its parts</span>
      </figcaption>
      <motion.div className="grid" style={motionOff ? undefined : { rotateX, rotateY }}>
        {/* Holds the final height, so that nothing below jumps. */}
        <ul className={`${tilesClass(true)} invisible`} aria-hidden>
          {PARTS.map((part, i) => (
            <Tile key={part.key} part={part} index={i} typed={SAMPLE.length} split />
          ))}
        </ul>
        <ul className={tilesClass(split)}>
          {PARTS.map((part, i) => (
            <Tile key={part.key} part={part} index={i} typed={typed} split={split} />
          ))}
        </ul>
      </motion.div>
    </figure>
  )
}

/** The first screen: the promise in one line, and a number that shows it. */
export function Hero({ onStart }: { onStart: () => void }) {
  return (
    <div className="text-center">
      <h1
        id="title-checker"
        tabIndex={-1}
        className="mx-auto w-fit font-display text-[clamp(2rem,9.5vw,3.75rem)] leading-[1.12] font-medium tracking-[-0.02em] text-main text-balance"
      >
        <motion.span className="inline-block" {...rise(0.05)}>
          Every
        </motion.span>{' '}
        <motion.span className="inline-block" {...rise(0.14)}>
          <span className="title-block">company number</span>
        </motion.span>{' '}
        <motion.span className="inline-block" {...rise(0.23)}>
          tells a{' '}
          <span className="relative inline-block italic">
            story.
            <svg
              viewBox="0 0 120 12"
              preserveAspectRatio="none"
              className="absolute -bottom-[0.08em] left-0 h-[0.18em] w-full text-gold"
              aria-hidden
            >
              <path
                className="title-line"
                d="M2 8 C 30 2, 78 2, 118 6"
                pathLength={1}
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </motion.span>
      </h1>
      <motion.p className="mx-auto mt-4 max-w-[48rem] text-lg text-balance" {...rise(0.36)}>
        Paste your CINs and LLPINs. See what each part means, and exactly what is wrong.
      </motion.p>
      <motion.div className="mt-5" {...rise(0.48)}>
        <button
          type="button"
          onClick={onStart}
          className="press inline-flex min-h-11 items-center gap-2 rounded-xl border border-control bg-panel px-5 font-medium text-main hover:border-main"
        >
          Check your numbers <ArrowDown size={18} aria-hidden className="nudge-down" />
        </button>
      </motion.div>
      <LivingNumber />
    </div>
  )
}
