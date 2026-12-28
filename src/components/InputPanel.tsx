import { CircleAlert } from 'lucide-react'
import type { RefObject } from 'react'
import { MAX_LINES, splitLines } from '../engine/inputProcessor'
import { formatCount, plural } from '../utils/format'

interface InputPanelProps {
  inputRef: RefObject<HTMLTextAreaElement | null>
  text: string
  /** True after pressing "Check numbers" with nothing in the box. */
  showEmptyError: boolean
  /** Set after "Clear" or "Try an example" removed the user's own text. */
  undoMessage: string | null
  onChange: (text: string) => void
  onCheck: () => void
  onExample: () => void
  onClear: () => void
  onUndo: () => void
}

const QUIET_BUTTON =
  'min-h-11 rounded-lg px-3 font-medium text-main transition-colors duration-150 hover:bg-main-pale active:bg-line disabled:cursor-default disabled:text-quiet disabled:hover:bg-transparent'

export function InputPanel(props: InputPanelProps) {
  const { inputRef, text, showEmptyError, undoMessage } = props
  const { lines, notChecked } = splitLines(text)
  const count = lines.length + notChecked

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        props.onCheck()
      }}
      className="rounded-xl border border-line bg-white p-4 shadow-[0_1px_2px_rgb(24_32_51/0.04),0_8px_24px_rgb(24_32_51/0.05)] sm:p-6"
    >
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <label htmlFor="numbers" className="font-medium">
          CINs and LLPINs, one per line
        </label>
        <span id="line-count" className="shrink-0 text-sm text-quiet tabular-nums">
          {plural(count, 'line')}
        </span>
      </div>
      <textarea
        id="numbers"
        ref={inputRef}
        rows={8}
        wrap="off"
        value={text}
        onChange={(event) => props.onChange(event.target.value)}
        placeholder={'L17110MH1973PLC019786\nAAA-1234'}
        spellCheck={false}
        autoCapitalize="characters"
        autoCorrect="off"
        autoComplete="off"
        aria-invalid={showEmptyError}
        aria-describedby={showEmptyError ? 'empty-error' : 'line-count'}
        className={`block w-full resize-y rounded-lg border bg-white p-3 font-mono text-base leading-7 transition-colors duration-150 placeholder:text-[#6b7280] focus-visible:outline-offset-0 ${
          showEmptyError ? 'border-invalid' : 'border-control hover:border-quiet'
        }`}
      />
      {showEmptyError && (
        <p id="empty-error" role="alert" className="mt-2 flex items-center gap-1.5 text-sm text-invalid">
          <CircleAlert size={16} className="shrink-0" aria-hidden />
          Paste at least one CIN or LLPIN, or try an example.
        </p>
      )}
      {notChecked > 0 && (
        <p className="mt-2 text-sm text-note">
          Only the first {formatCount(MAX_LINES)} lines will be checked.
        </p>
      )}
      {undoMessage && (
        <p role="status" className="mt-2 text-sm text-quiet">
          {undoMessage}{' '}
          <button
            type="button"
            onClick={props.onUndo}
            className="min-h-11 rounded font-medium text-main underline underline-offset-4 hover:text-main-dark sm:min-h-0"
          >
            Undo
          </button>
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="submit"
          className="min-h-11 w-full rounded-lg bg-main px-6 font-medium text-white transition-colors duration-150 hover:bg-main-dark active:bg-ink sm:w-auto"
        >
          Check numbers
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
