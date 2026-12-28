import { Accessibility, Check, History, Pause, Play, ScanSearch } from 'lucide-react'
import { motion, useScroll, useSpring } from 'motion/react'
import { useEffect, useState } from 'react'
import { isMotionOff, systemReduces, togglePaused, useMotionOff } from '../hooks/motionSetting'
import { VIEW_LINKS, VIEW_NAMES, VIEWS, type View } from '../hooks/useView'

const ICONS: Record<View, typeof Check> = { checker: ScanSearch, history: History, accessibility: Accessibility }

/** Lets everybody stop the movement, also when their device has no setting for it. */
function MotionToggle() {
  const off = useMotionOff()
  if (systemReduces()) return null
  const Icon = off ? Play : Pause
  return (
    <button
      type="button"
      onClick={togglePaused}
      className="press inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl px-2.5 text-sm font-medium text-main hover:bg-main-pale"
    >
      <Icon size={16} aria-hidden />
      <span className="max-sm:sr-only">{off ? 'Play motion' : 'Pause motion'}</span>
    </button>
  )
}

/** The top bar: the brand, the three views and the motion switch. */
export function SiteHeader({ view, onSkip }: { view: View; onSkip: () => void }) {
  const { scrollY, scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 30 })
  const [isSmall, setIsSmall] = useState(false)
  /** The menu item under the pointer or with the keyboard focus. */
  const [pointed, setPointed] = useState<View | null>(null)
  // Two limits, so that it does not flicker when the page stops exactly on one.
  useEffect(() => scrollY.on('change', (y) => setIsSmall((small) => (small ? y > 16 : y > 64))), [scrollY])

  return (
    <header className="site-header z-20 border-b border-line bg-panel">
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          onSkip()
        }}
        className="sr-only z-10 rounded-xl bg-main px-4 py-3 font-medium text-on-main focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        Skip to the main content
      </a>
      <div
        className={`mx-auto flex max-w-[83rem] flex-wrap items-center justify-between gap-x-4 px-4 transition-[padding] duration-300 sm:px-6 ${
          isSmall ? 'py-1' : 'py-2.5'
        }`}
      >
        <p className="group flex items-center gap-2.5 text-lg font-semibold tracking-[-0.01em]">
          <span
            className="grid size-8 place-items-center rounded-lg bg-main text-gold transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
            aria-hidden
          >
            <Check size={18} strokeWidth={3} aria-hidden className="draw-on-hover" />
          </span>
          FileSure
          <span className="hidden border-l border-line pl-2.5 text-sm font-medium text-quiet md:inline">
            CIN & LLPIN Checker
          </span>
        </p>
        <div className="contents items-center sm:flex sm:gap-1">
          <MotionToggle />
          <nav aria-label="Main" className="-mx-3 flex flex-wrap max-sm:w-full sm:mx-0 sm:gap-1" onPointerLeave={() => setPointed(null)}>
            {VIEWS.map((name) => {
              const Icon = ICONS[name]
              return (
                <a
                  key={name}
                  href={VIEW_LINKS[name]}
                  aria-current={name === view ? 'page' : undefined}
                  onPointerEnter={(event) => event.pointerType === 'mouse' && setPointed(name)}
                  className={`menu-${name} group press relative inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-[0.9375rem] font-medium text-main ${
                    name === view ? 'font-semibold' : ''
                  }`}
                >
                  {pointed === name && (
                    <motion.span
                      layoutId="menu-pill"
                      className="absolute inset-0 rounded-xl bg-main-pale"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      initial={isMotionOff() ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      aria-hidden
                    />
                  )}
                  <Icon size={16} aria-hidden className="menu-icon relative max-sm:hidden" />
                  <span className="relative">{VIEW_NAMES[name]}</span>
                  {name === view && <span className="menu-line" aria-hidden />}
                </a>
              )
            })}
          </nav>
        </div>
      </div>
      <motion.div className="scroll-line" style={{ scaleX: progress }} aria-hidden />
    </header>
  )
}

export function SiteFooter({ onHowItWorks }: { onHowItWorks: () => void }) {
  const link = 'text-link inline-flex min-h-11 items-center font-medium'
  return (
    <footer className="border-t border-line bg-panel">
      <div className="mx-auto flex max-w-[83rem] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-4 text-sm text-quiet sm:px-6">
        <p>Made as a FileSure take-home project. Not an official FileSure or MCA service.</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          <a
            href={VIEW_LINKS.checker}
            onClick={(event) => {
              event.preventDefault()
              onHowItWorks()
            }}
            className={link}
          >
            <span>How this works</span>
          </a>
          <a href={VIEW_LINKS.accessibility} className={link}>
            <span>Accessibility</span>
          </a>
        </nav>
      </div>
    </footer>
  )
}
