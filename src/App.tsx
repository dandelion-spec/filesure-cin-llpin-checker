import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { AccessibilityView } from './components/AccessibilityView'
import { Announcer, type Announcement } from './components/Announcer'
import { HistoryView } from './components/HistoryView'
import { InputPanel } from './components/InputPanel'
import { HowItWorks } from './components/HowItWorks'
import { FormatGuide, Intro } from './components/Intro'
import { Results } from './components/Results'
import { SiteFooter, SiteHeader } from './components/SiteFrame'
import { checkIdentifiers } from './engine/checkIdentifiers'
import { splitLines } from './engine/inputProcessor'
import type { CheckReport } from './engine/types'
import { EXAMPLE } from './example'
import type { SavedCheck, SaveOutcome } from './history/historyStore'
import { history } from './hooks/useHistory'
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

const TITLE = 'CIN & LLPIN Checker'

/** Where a checked list came from, or what happened to it in the history. */
type Origin = SaveOutcome | 'example' | { openedFrom: number }

/** One finished check, with the text it was made from. */
interface Checked {
  id: number
  text: string
  report: CheckReport
  origin: Origin
}

function originNote(origin: Origin): ReactNode {
  if (typeof origin === 'object') return `Saved check from ${formatDateTime(origin.openedFrom)}.`
  if (origin === 'example') return 'This is the example list. It is not saved in your history.'
  if (origin === 'too-long') return 'This list is too long to save in your history.'
  if (origin === 'not-stored') return 'Your browser did not let this page save your history.'
  return (
    <>
      Saved in your{' '}
      <a href={VIEW_LINKS.history} className="inline-block py-1 font-medium text-main underline underline-offset-4 hover:text-main-dark">
        history
      </a>
      , in this browser only.
    </>
  )
}

export default function App() {
  const view = useView()
  const [text, setText] = useState('')
  const [checked, setChecked] = useState<Checked | null>(null)
  const [showEmptyError, setShowEmptyError] = useState(false)
  const [pasteBlocked, setPasteBlocked] = useState(false)
  const [undo, setUndo] = useState<{ text: string; message: string } | null>(null)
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

  // On a small screen the results start below the fold, so bring them up.
  useEffect(() => {
    const section = resultsRef.current
    if (checkId === undefined || !section) return
    if (section.getBoundingClientRect().top > window.innerHeight * 0.6) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      section.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    }
  }, [checkId])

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
      setChecked(isEmpty ? null : { id: nextCheckId.current++, text: value, report, origin: save() })
    })
    if (isEmpty) inputRef.current?.focus()
    return isEmpty ? null : report
  }

  /** Replaces the box, and offers "Undo" if the user's own text was in it. */
  function replaceText(value: string, message: string): boolean {
    const isOwnText = text.trim() !== '' && text !== EXAMPLE && text !== value
    setUndo(isOwnText ? { text, message } : null)
    setText(value)
    setShowEmptyError(false)
    setPasteBlocked(false)
    return isOwnText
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
    replaceText(next, 'Your clipboard was added.')
    const { lines, notChecked } = splitLines(next)
    announce(announcePasted(lines.length + notChecked))
    inputRef.current?.focus()
  }

  /** Shows a saved check. The year of that day is used, so the results are the same. */
  function openSaved({ text: value, savedAt }: SavedCheck) {
    const report = checkIdentifiers(value, new Date(savedAt).getFullYear())
    replaceText(value, 'Your list was replaced by the saved check.')
    setChecked({ id: nextCheckId.current++, text: value, report, origin: { openedFrom: savedAt } })
    announce(announceOpened(formatDateTime(savedAt), report.summary))
    goToChecker(() => resultsRef.current)
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader view={view} onSkip={() => mainRef.current?.focus()} />
      <main
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-[83rem] flex-1 px-4 pt-10 pb-14 outline-none sm:px-6 sm:pt-16 sm:pb-20"
      >
        {/* Hidden, not removed, so that open details are still open when you come back. */}
        <div hidden={view !== 'checker'}>
          <Intro />
          <div className="mx-auto mt-7 max-w-[47.5rem] sm:mt-10">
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
          </div>

          {checked ? (
            <section ref={resultsRef} tabIndex={-1} aria-label="Results" className="mt-10 scroll-mt-4 rounded-2xl">
              <Results
                key={checked.id}
                report={checked.report}
                outdated={checked.text !== text}
                announce={announce}
                note={originNote(checked.origin)}
              />
            </section>
          ) : (
            <FormatGuide />
          )}

          <HowItWorks open={howOpen} onToggle={() => setHowOpen(!howOpen)} buttonRef={howRef} />
        </div>

        {view === 'history' && <HistoryView onOpen={openSaved} announce={announce} />}
        {view === 'accessibility' && <AccessibilityView />}
      </main>

      <Announcer announcement={announcement} />

      <SiteFooter
        onHowItWorks={() => {
          setHowOpen(true)
          goToChecker(() => howRef.current)
        }}
      />
    </div>
  )
}
