import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { AccessibilityView } from './components/AccessibilityView'
import { Announcer, type Announcement } from './components/Announcer'
import { HistoryView } from './components/HistoryView'
import { InputPanel } from './components/InputPanel'
import { HowItWorks } from './components/HowItWorks'
import { FormatGuide } from './components/FormatGuide'
import { Hero } from './components/Hero'
import { Results } from './components/Results'
import { Reveal } from './components/Reveal'
import { ScrollStage } from './components/ScrollStage'
import { SiteFooter, SiteHeader } from './components/SiteFrame'
import { checkIdentifiers } from './engine/checkIdentifiers'
import { splitLines } from './engine/inputProcessor'
import type { CheckReport } from './engine/types'
import { EXAMPLE } from './example'
import type { SavedCheck, SaveOutcome } from './history/historyStore'
import { history } from './hooks/useHistory'
import { isMotionOff, useMotionOff } from './hooks/motionSetting'
import { usePointerLight } from './hooks/usePointerLight'
import { useSwipe } from './hooks/useSwipe'
import { useView, VIEW_LINKS, VIEW_NAMES } from './hooks/useView'
import {
  ANNOUNCE,
  announceCheck,
  announceClear,
  announceExample,
  announceOpened,
  announcePasted,
} from './utils/announcements'
import { formatDateTime } from './utils/format'
import { undoFor, type Undo } from './utils/undo'

const TITLE = 'CIN & LLPIN Checker'

/** Where a checked list came from, or what happened to it in the history. */
type Origin = SaveOutcome | 'example' | { openedFrom: number }

/** One finished check, with the text it was made from. */
interface Checked {
  id: number
  text: string
  report: CheckReport
  origin: Origin
  /** True for a new check, false for one that was opened from the history. */
  fresh: boolean
}

function originNote(origin: Origin): ReactNode {
  if (typeof origin === 'object') return `Saved check from ${formatDateTime(origin.openedFrom)}.`
  if (origin === 'example') return 'This is the example list. It is not saved in your history.'
  if (origin === 'too-long') return 'This list is too long to save in your history.'
  if (origin === 'not-stored') return 'Your browser did not let this page save your history.'
  return (
    <>
      Saved in your{' '}
      <a href={VIEW_LINKS.history} className="text-link inline-flex min-h-11 items-center font-medium">
        <span>history</span>
      </a>
      , in this browser only.
    </>
  )
}

export default function App() {
  const view = useView()
  const motionOff = useMotionOff()
  const [text, setText] = useState('')
  const [checked, setChecked] = useState<Checked | null>(null)
  const [showEmptyError, setShowEmptyError] = useState(false)
  const [pasteBlocked, setPasteBlocked] = useState(false)
  const [undo, setUndo] = useState<Undo | null>(null)
  const [announcement, setAnnouncement] = useState<Announcement>({ id: 0, text: '' })
  const [howOpen, setHowOpen] = useState(false)
  /** The check for which we already said that the list changed. */
  const outdatedCheck = useRef(0)
  const nextCheckId = useRef(1)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const resultsRef = useRef<HTMLElement>(null)
  const howRef = useRef<HTMLButtonElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const checkId = checked?.id
  const isFresh = checked?.fresh ?? false
  useSwipe(mainRef, view)
  usePointerLight()

  // After a new check the page glides down to the results. The browser stops
  // this by itself as soon as the user scrolls.
  useEffect(() => {
    if (checkId === undefined || !isFresh) return
    resultsRef.current?.scrollIntoView({ behavior: isMotionOff() ? 'auto' : 'smooth', block: 'start' })
  }, [checkId, isFresh])

  // A new view starts at its heading, so that a screen reader says where you are.
  // When something else should get the focus, it is put in focusNext first.
  const shownView = useRef(view)
  const focusNext = useRef<(() => HTMLElement | null) | null>(null)
  useEffect(() => {
    document.title = view === 'checker' ? TITLE : `${VIEW_NAMES[view]} | ${TITLE}`
    if (shownView.current === view) return
    shownView.current = view
    const target = focusNext.current?.() ?? document.getElementById(`title-${view}`)
    focusNext.current = null
    window.scrollTo(0, 0)
    target?.focus()
  }, [view])

  function goToChecker(target: () => HTMLElement | null) {
    if (view === 'checker') {
      target()?.focus()
      return
    }
    focusNext.current = target
    window.location.hash = VIEW_LINKS.checker
  }

  /** From the opening section down to the box. */
  function startChecking() {
    const input = inputRef.current
    input?.focus({ preventScroll: true })
    input?.form?.scrollIntoView({ behavior: isMotionOff() ? 'auto' : 'smooth', block: 'center' })
  }

  const announce = (message: string) => setAnnouncement(({ id }) => ({ id: id + 1, text: message }))

  /** Checks the text and returns the report, or null when there is nothing to check. */
  function check(value: string): CheckReport | null {
    const now = new Date()
    const report = checkIdentifiers(value, now.getFullYear())
    const isEmpty = report.results.length === 0
    const save = () => (value === EXAMPLE ? 'example' : history.add(value, report, now.getTime()))
    // The error must be on the page before the focus moves, because a screen
    // reader reads it together with the box.
    flushSync(() => {
      setShowEmptyError(isEmpty)
      setChecked(isEmpty ? null : { id: nextCheckId.current++, text: value, report, origin: save(), fresh: true })
    })
    if (isEmpty) inputRef.current?.focus()
    return isEmpty ? null : report
  }

  /** Replaces the box. Returns true if "Undo" can bring the previous text back. */
  function replaceText(value: string, message: string, previous = text): boolean {
    const nextUndo = undoFor(previous, value, message)
    setUndo(nextUndo)
    setText(value)
    setShowEmptyError(false)
    setPasteBlocked(false)
    return nextUndo !== null
  }

  function changeText(value: string) {
    setText(value)
    setShowEmptyError(false)
    setPasteBlocked(false)
    setUndo(null)
    // Said once after each check, so that typing is not interrupted.
    if (checked && value !== checked.text && outdatedCheck.current !== checked.id) {
      outdatedCheck.current = checked.id
      announce(ANNOUNCE.outdated)
    }
  }

  /** Adds the clipboard below what is already in the box. */
  async function paste() {
    let pasted: string
    try {
      pasted = await navigator.clipboard.readText()
    } catch {
      // The browser said no, or it has no Paste button support.
      setPasteBlocked(true)
      announce(ANNOUNCE.pasteBlocked)
      inputRef.current?.focus()
      return
    }
    // Read from the box itself: the user may have typed while the browser asked.
    const current = inputRef.current?.value ?? text
    const kept = current.trim() === '' || current === EXAMPLE ? '' : current.replace(/\n*$/, '\n')
    const next = kept + pasted
    if (checked && next !== checked.text) outdatedCheck.current = checked.id
    replaceText(next, 'Your clipboard was added.', current)
    const { lines, notChecked } = splitLines(next)
    announce(announcePasted(lines.length + notChecked))
    inputRef.current?.focus()
  }

  /** Shows a saved check. The year of that day is used, so the results are the same. */
  function openSaved({ text: value, savedAt }: SavedCheck) {
    const report = checkIdentifiers(value, new Date(savedAt).getFullYear())
    replaceText(value, 'Your list was replaced by the saved check.')
    setChecked({ id: nextCheckId.current++, text: value, report, origin: { openedFrom: savedAt }, fresh: false })
    announce(announceOpened(formatDateTime(savedAt), report.summary))
    goToChecker(() => resultsRef.current)
  }

  return (
    <MotionConfig reducedMotion={motionOff ? 'always' : 'never'}>
      <div className="flex min-h-dvh flex-col overflow-x-clip">
        <SiteHeader view={view} onSkip={() => mainRef.current?.focus()} />
        <main
          ref={mainRef}
          tabIndex={-1}
            className="page w-full flex-1 px-4 pt-8 pb-14 outline-none sm:px-6 sm:pt-12 sm:pb-20"
        >
          <div className="mx-auto max-w-[80rem]">
            {/* Hidden, not removed, so that open details are still open when you come back. */}
            <div hidden={view !== 'checker'}>
              <Hero onStart={startChecking} />
              <div className="mx-auto mt-10 max-w-[47.5rem] sm:mt-12">
                <ScrollStage>
                  <InputPanel
                    inputRef={inputRef}
                    text={text}
                    showEmptyError={showEmptyError}
                    pasteBlocked={pasteBlocked}
                    undoMessage={undo?.message ?? null}
                    onChange={changeText}
                    onCheck={() => {
                      const report = check(text)
                      if (report) announce(announceCheck(report.summary))
                      return report !== null
                    }}
                    onPaste={paste}
                    onExample={() => {
                      const replacedOwnText = replaceText(EXAMPLE, 'Your list was replaced by the example.')
                      const report = check(EXAMPLE)
                      if (report) announce(announceExample(report.summary, replacedOwnText))
                    }}
                    onClear={() => {
                      announce(announceClear(replaceText('', 'Your list was cleared.')))
                      setChecked(null)
                      inputRef.current?.focus()
                    }}
                    onUndo={() => {
                      if (!undo) return
                      announce(ANNOUNCE.undone)
                      setText(undo.text)
                      setUndo(null)
                      setChecked(null)
                      inputRef.current?.focus()
                    }}
                  />
                </ScrollStage>
              </div>

              <AnimatePresence initial={false}>
                {checked && (
                  <motion.section
                    key="results"
                    ref={resultsRef}
                    tabIndex={-1}
                    aria-label="Results"
                    className="mt-10 scroll-mt-24 rounded-2xl"
                    exit={{ opacity: 0, y: 16, transition: { duration: motionOff ? 0 : 0.18 } }}
                  >
                    <Results
                      key={checked.id}
                      report={checked.report}
                      outdated={checked.text !== text}
                      announce={announce}
                      note={originNote(checked.origin)}
                      fresh={checked.fresh}
                    />
                  </motion.section>
                )}
              </AnimatePresence>
              {!checked && <FormatGuide />}

              <Reveal className="mt-8">
                <HowItWorks open={howOpen} onToggle={() => setHowOpen(!howOpen)} buttonRef={howRef} />
              </Reveal>
            </div>

            {view === 'history' && <HistoryView onOpen={openSaved} announce={announce} />}
            {view === 'accessibility' && <AccessibilityView />}
          </div>
        </main>

        <Announcer announcement={announcement} />

        <SiteFooter
          onHowItWorks={() => {
            setHowOpen(true)
            goToChecker(() => howRef.current)
          }}
        />
      </div>
    </MotionConfig>
  )
}
