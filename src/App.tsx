import { useEffect, useRef, useState } from 'react'
import { InputPanel } from './components/InputPanel'
import { HowItWorks } from './components/HowItWorks'
import { FormatGuide, Intro } from './components/Intro'
import { Results } from './components/Results'
import { checkIdentifiers } from './engine/checkIdentifiers'
import type { CheckReport } from './engine/types'
import { EXAMPLE } from './example'
import { summaryText } from './utils/describeResult'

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
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const resultsRef = useRef<HTMLElement>(null)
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

  function check(value: string) {
    const report = checkIdentifiers(value, new Date().getFullYear())
    const isEmpty = report.results.length === 0
    setShowEmptyError(isEmpty)
    setChecked(isEmpty ? null : { id: (checkId ?? 0) + 1, text: value, report })
    if (isEmpty) inputRef.current?.focus()
  }

  /** Replaces the box, and offers "Undo" if the user's own text was in it. */
  function replaceText(value: string, message: string) {
    const isOwnText = text.trim() !== '' && text !== EXAMPLE
    setUndo(isOwnText ? { text, message } : null)
    setText(value)
    setShowEmptyError(false)
  }

  return (
    <main className="mx-auto max-w-[1328px] px-4 pt-8 pb-12 sm:px-6 sm:pt-14 sm:pb-16">
      <Intro />
      <div className="mx-auto mt-6 max-w-[760px] sm:mt-8">
        <InputPanel
          inputRef={inputRef}
          text={text}
          showEmptyError={showEmptyError}
          undoMessage={undo?.message ?? null}
          onChange={(value) => {
            setText(value)
            setShowEmptyError(false)
            setUndo(null)
          }}
          onCheck={() => check(text)}
          onExample={() => {
            replaceText(EXAMPLE, 'Your list was replaced by the example.')
            check(EXAMPLE)
          }}
          onClear={() => {
            replaceText('', 'Your list was cleared.')
            setChecked(null)
            inputRef.current?.focus()
          }}
          onUndo={() => {
            if (!undo) return
            setText(undo.text)
            setUndo(null)
            setChecked(null)
            inputRef.current?.focus()
          }}
        />
      </div>

      {/* Always on the page, so screen readers notice when the text changes. */}
      <p role="status" className="sr-only">
        {checked ? summaryText(checked.report.summary) : ''}
      </p>

      {checked ? (
        <section ref={resultsRef} aria-label="Results" className="mt-6 scroll-mt-4">
          <Results key={checked.id} report={checked.report} outdated={checked.text !== text} />
        </section>
      ) : (
        <FormatGuide />
      )}

      <HowItWorks />
    </main>
  )
}
