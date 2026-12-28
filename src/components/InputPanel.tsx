import { CircleAlert, ClipboardPaste, Eraser, ScanSearch, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { MAX_LINES, splitLines } from '../engine/inputProcessor'
import { isMotionOff } from '../hooks/motionSetting'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { formatCount } from '../utils/format'

interface InputPanelProps {
  inputRef: RefObject<HTMLTextAreaElement | null>
  text: string
  /** True after pressing "Check identifiers" with nothing in the box. */
  showEmptyError: boolean
  /** True when the browser did not let the Paste button read the clipboard. */
  pasteBlocked: boolean
  /** Set after "Clear", "Paste" or "Try an example" changed the user's own text. */
  undoMessage: string | null
  onChange: (text: string) => void
  /** Returns false when there was nothing to check. */
  onCheck: () => boolean
  onExample: () => void
  onPaste: () => void
  onClear: () => void
  onUndo: () => void
}

const QUIET_BUTTON =
  'press inline-flex min-h-12 flex-auto items-center justify-center gap-1.5 rounded-xl px-3.5 font-medium max-w-full big-text:px-2 text-main hover:bg-main-pale active:bg-line disabled:cursor-default disabled:text-quiet disabled:hover:bg-transparent sm:flex-none'

const TICK_MS = 1100

/** A tick that draws itself. */
function Tick() {
  return (
    <svg viewBox="0 0 24 24" className="draw size-5" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
      <path d="M5 12.5l4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function InputPanel(props: InputPanelProps) {
  const { inputRef, text, showEmptyError, pasteBlocked, undoMessage } = props
  const { lines, notChecked } = splitLines(text)
  const count = lines.length + notChecked

  /** Goes up with every finished check, and starts the scan line again. */
  const [scan, setScan] = useState(0)
  const [showTick, setShowTick] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  // A phone keyboard has no Shift+Enter, so there Enter always starts a new line.
  const byTouch = useMediaQuery('(hover: none) and (pointer: coarse)')

  useEffect(() => {
    if (scan === 0) return
    setShowTick(true)
    const timer = setTimeout(() => setShowTick(false), TICK_MS)
    return () => clearTimeout(timer)
  }, [scan])

  /** The check itself never waits for the movement. */
  function submit() {
    if (props.onCheck()) {
      setScan(scan + 1)
    } else if (!isMotionOff()) {
      boxRef.current?.animate(
        [{ translate: '0' }, { translate: '-7px' }, { translate: '5px' }, { translate: '-2px' }, { translate: '0' }],
        { duration: 320, easing: 'ease-out' },
      )
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
      aria-label="Numbers to check"
      className="surface p-4 shadow-raised sm:p-8"
    >
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3">
        <label htmlFor="numbers" className="font-medium max-[22.4375rem]:text-sm">
          CINs and LLPINs, one per line
        </label>
        <span className="text-sm text-quiet tabular-nums">
          <span key={count} className={count > 0 ? 'count-pop' : ''}>
            {formatCount(count)}
          </span>{' '}
          of {formatCount(MAX_LINES)} identifiers
        </span>
      </div>
      <div ref={boxRef} className="relative">
        <textarea
          id="numbers"
          ref={inputRef}
          rows={7}
          wrap="off"
          value={text}
          onChange={(event) => props.onChange(event.target.value)}
          onKeyDown={(event) => {
            const isPlainEnter =
              event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey
            if (!isPlainEnter || byTouch || event.nativeEvent.isComposing) return
            event.preventDefault()
            submit()
          }}
          enterKeyHint={byTouch ? 'enter' : 'go'}
          placeholder={'L17110MH1973PLC019786\nAAA-1234'}
          spellCheck={false}
          autoCapitalize="characters"
          autoCorrect="off"
          autoComplete="off"
          aria-invalid={showEmptyError}
          aria-describedby={showEmptyError ? 'empty-error format-hint enter-hint' : 'format-hint enter-hint'}
          className={`block w-full resize-y rounded-xl border bg-field p-3 sm:p-4 font-mono text-base leading-7 transition-[border-color,box-shadow] duration-150 placeholder:text-placeholder focus-visible:border-main focus-visible:shadow-focus focus-visible:outline-offset-0 ${
            showEmptyError ? 'border-invalid' : 'border-control hover:border-main'
          }`}
        />
        {scan > 0 && (
          <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl" aria-hidden>
            <span key={scan} className="scan-line" />
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-quiet" id="enter-hint">
        {byTouch
          ? 'Enter starts a new line. Press “Check identifiers” when you are ready.'
          : 'Enter checks the list. Shift+Enter starts a new line.'}
      </p>
      <p id="format-hint" className="sr-only">
        A CIN has 21 letters and digits. An LLPIN has 3 letters and 4 digits.
      </p>
      {showEmptyError && (
        <p id="empty-error" className="mt-2 flex items-center gap-1.5 text-sm text-invalid">
          <CircleAlert size={16} className="shrink-0" aria-hidden />
          Paste at least one CIN or LLPIN, or try an example.
        </p>
      )}
      {notChecked > 0 && (
        <p className="mt-2 text-sm text-note">Only the first {formatCount(MAX_LINES)} identifiers will be checked.</p>
      )}
      {pasteBlocked && (
        <p className="mt-2 text-sm text-note">
          Your browser blocked pasting. Click in the box and press Ctrl+V, or hold and choose Paste on a phone.
        </p>
      )}
      {undoMessage && (
        <p className="mt-2 text-sm text-quiet">
          {undoMessage}{' '}
          <button type="button" onClick={props.onUndo} className="min-h-11 text-link rounded px-1 font-medium">
            <span>Undo</span>
          </button>
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="submit"
          className="check-button inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-main px-7 font-semibold text-on-main shadow-button big-text:px-3 sm:w-auto"
        >
          <span className="grid size-5 shrink-0 place-items-center text-gold" aria-hidden>
            {showTick ? <Tick key={scan} /> : <ScanSearch size={20} className="check-icon" aria-hidden />}
          </span>
          Check identifiers
        </button>
        <button type="button" onClick={props.onPaste} className={QUIET_BUTTON}>
          <ClipboardPaste size={16} className="max-sm:hidden" aria-hidden /> Paste
        </button>
        <button type="button" onClick={props.onExample} className={QUIET_BUTTON}>
          <Sparkles size={16} className="max-sm:hidden" aria-hidden /> Try an example
        </button>
        <button type="button" onClick={props.onClear} disabled={text === ''} className={QUIET_BUTTON}>
          <Eraser size={16} className="max-sm:hidden" aria-hidden /> Clear
        </button>
      </div>
    </form>
  )
}
