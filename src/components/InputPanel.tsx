import { CircleAlert } from 'lucide-react'
import type { RefObject } from 'react'
import { MAX_LINES, splitLines } from '../engine/inputProcessor'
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
  onCheck: () => void
  onExample: () => void
  onPaste: () => void
  onClear: () => void
  onUndo: () => void
}

const QUIET_BUTTON =
  'press min-h-11 flex-auto rounded-xl px-4 font-medium whitespace-nowrap text-main hover:bg-main-pale active:bg-line disabled:cursor-default disabled:text-quiet disabled:hover:bg-transparent sm:flex-none'

export function InputPanel(props: InputPanelProps) {
  const { inputRef, text, showEmptyError, pasteBlocked, undoMessage } = props
  const { lines, notChecked } = splitLines(text)
  const count = lines.length + notChecked

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        props.onCheck()
      }}
      aria-label="Numbers to check"
      className="surface p-4 shadow-raised sm:p-8"
    >
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3">
        <label htmlFor="numbers" className="font-medium max-[22.4375rem]:text-sm">
          CINs and LLPINs, one per line
        </label>
        <span className="shrink-0 text-sm text-quiet tabular-nums">
          {formatCount(count)} of {formatCount(MAX_LINES)} identifiers
        </span>
      </div>
      <textarea
        id="numbers"
        ref={inputRef}
        rows={7}
        wrap="off"
        value={text}
        onChange={(event) => props.onChange(event.target.value)}
        placeholder={'L17110MH1973PLC019786\nAAA-1234'}
        spellCheck={false}
        autoCapitalize="characters"
        autoCorrect="off"
        autoComplete="off"
        aria-invalid={showEmptyError}
        aria-describedby={showEmptyError ? 'empty-error format-hint' : 'format-hint'}
        className={`block w-full resize-y rounded-xl border bg-field p-3 sm:p-4 font-mono text-base leading-7 transition-[border-color,box-shadow] duration-150 placeholder:text-placeholder focus-visible:border-main focus-visible:shadow-focus focus-visible:outline-offset-0 ${
          showEmptyError ? 'border-invalid' : 'border-control hover:border-main'
        }`}
      />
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
        <p className="mt-2 text-sm text-note">
          Only the first {formatCount(MAX_LINES)} identifiers will be checked.
        </p>
      )}
      {pasteBlocked && (
        <p className="mt-2 text-sm text-note">
          Your browser blocked pasting. Click in the box and press Ctrl+V, or hold and choose Paste on a phone.
        </p>
      )}
      {undoMessage && (
        <p className="mt-2 text-sm text-quiet">
          {undoMessage}{' '}
          <button
            type="button"
            onClick={props.onUndo}
            className="min-h-11 rounded px-1 font-medium text-main underline underline-offset-4 transition-colors duration-150 hover:text-main-dark"
          >
            Undo
          </button>
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="submit"
          className="press min-h-12 w-full rounded-xl bg-main px-8 font-semibold text-on-main shadow-button hover:bg-main-dark active:bg-ink sm:w-auto"
        >
          Check identifiers
        </button>
        <button type="button" onClick={props.onPaste} className={QUIET_BUTTON}>
          Paste
        </button>
        <button type="button" onClick={props.onExample} className={QUIET_BUTTON}>
          Try an example
        </button>
        <button type="button" onClick={props.onClear} disabled={text === ''} className={QUIET_BUTTON}>
          Clear
        </button>
      </div>
    </form>
  )
}
