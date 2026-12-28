import { useEffect, useRef } from 'react'

interface ConfirmDialogProps {
  title: string
  text: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Asks before something that cannot be undone. The browser's own <dialog> keeps
 * the keyboard inside, closes on Escape and gives the focus back afterwards.
 */
export function ConfirmDialog({ title, text, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      onClose={onCancel}
      aria-labelledby="dialog-title"
      aria-describedby="dialog-text"
      className="dialog surface m-auto w-[calc(100%-2rem)] max-w-md p-6 text-ink shadow-raised backdrop:bg-ink/50"
    >
      <h2 id="dialog-title" className="text-lg font-semibold">
        {title}
      </h2>
      <p id="dialog-text" className="mt-2">
        {text}
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          autoFocus
          onClick={() => dialogRef.current?.close()}
          className="press min-h-11 rounded-xl border border-control bg-panel px-4 font-medium text-main hover:border-main hover:bg-soft"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="press min-h-11 rounded-xl bg-invalid px-4 font-medium text-on-main hover:bg-ink"
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
