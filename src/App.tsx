import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Announcer, type Announcement } from './components/Announcer'
import { InputPanel } from './components/InputPanel'
import { HowItWorks } from './components/HowItWorks'
import { FormatGuide, Intro } from './components/Intro'
import { Results } from './components/Results'
import { SiteFooter, SiteHeader } from './components/SiteFrame'
import { checkIdentifiers } from './engine/checkIdentifiers'
import type { CheckReport } from './engine/types'
import { EXAMPLE } from './example'
import { ANNOUNCE, announceCheck, announceClear, announceExample } from './utils/announcements'

/** One finished check, with the text it was made from. */
interface Checked {
  id: number
  text: string
  report: CheckReport
}

export default function App() {
  const [text, setText] = useState('')
  const [checked, setChecked] = useState<Checked | null>(null)
  const [showEmptyError, setShowEmptyError] = useState(false)
  const [undo, setUndo] = useState<{ text: string; message: string } | null>(null)
  const [announcement, setAnnouncement] = useState<Announcement>({ id: 0, text: '' })
  const [howOpen, setHowOpen] = useState(false)
  /** The check for which we already said that the list changed. */
  const outdatedCheck = useRef(0)
  const nextCheckId = useRef(1)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const resultsRef = useRef<HTMLElement>(null)
  const howRef = useRef<HTMLButtonElement>(null)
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

  const announce = (message: string) => setAnnouncement(({ id }) => ({ id: id + 1, text: message }))

  /** Checks the text and returns the report, or null when there is nothing to check. */
  function check(value: string): CheckReport | null {
    const report = checkIdentifiers(value, new Date().getFullYear())
    const isEmpty = report.results.length === 0
    // The error must be on the page before the focus moves, because a screen
    // reader reads it together with the box.
    flushSync(() => {
      setShowEmptyError(isEmpty)
      setChecked(isEmpty ? null : { id: nextCheckId.current++, text: value, report })
    })
    if (isEmpty) inputRef.current?.focus()
    return isEmpty ? null : report
  }

  /** Replaces the box, and offers "Undo" if the user's own text was in it. */
  function replaceText(value: string, message: string): boolean {
    const isOwnText = text.trim() !== '' && text !== EXAMPLE
    setUndo(isOwnText ? { text, message } : null)
    setText(value)
    setShowEmptyError(false)
    return isOwnText
  }

  function changeText(value: string) {
    setText(value)
    setShowEmptyError(false)
    setUndo(null)
    // Said once after each check, so that typing is not interrupted.
    if (checked && value !== checked.text && outdatedCheck.current !== checked.id) {
      outdatedCheck.current = checked.id
      announce(ANNOUNCE.outdated)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-linear-to-b from-soft to-page to-[28rem]">
      <SiteHeader
        onHowItWorks={() => {
          setHowOpen(true)
          howRef.current?.focus()
        }}
      />
      <main className="mx-auto w-full max-w-[83rem] flex-1 px-4 pt-10 pb-14 sm:px-6 sm:pt-16 sm:pb-20">
        <Intro />
        <div className="mx-auto mt-7 max-w-[47.5rem] sm:mt-10">
          <InputPanel
            inputRef={inputRef}
            text={text}
            showEmptyError={showEmptyError}
            undoMessage={undo?.message ?? null}
            onChange={changeText}
            onCheck={() => {
              const report = check(text)
              if (report) announce(announceCheck(report.summary))
            }}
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

        <Announcer announcement={announcement} />

        {checked ? (
          <section ref={resultsRef} aria-label="Results" className="mt-10 scroll-mt-4">
            <Results key={checked.id} report={checked.report} outdated={checked.text !== text} announce={announce} />
          </section>
        ) : (
          <FormatGuide />
        )}

        <HowItWorks open={howOpen} onToggle={() => setHowOpen(!howOpen)} buttonRef={howRef} />
      </main>
      <SiteFooter />
    </div>
  )
}
