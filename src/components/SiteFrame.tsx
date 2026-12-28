import { Check } from 'lucide-react'

/** The top bar: the brand on the left, one link on the right. */
export function SiteHeader({ onHowItWorks }: { onHowItWorks: () => void }) {
  return (
    <header className="border-b border-line bg-panel">
      <div className="mx-auto flex max-w-[83rem] flex-wrap items-center justify-between gap-x-4 px-4 py-2.5 sm:px-6">
        <p className="flex items-center gap-2.5 text-lg font-semibold tracking-[-0.01em]">
          <span className="grid size-8 place-items-center rounded-lg bg-main text-on-main" aria-hidden>
            <Check size={18} strokeWidth={3} />
          </span>
          FileSure
        </p>
        <nav aria-label="Main">
          <a
            href="#how"
            onClick={(event) => {
              event.preventDefault()
              onHowItWorks()
            }}
            className="press inline-flex min-h-11 items-center rounded-xl px-3 text-[0.9375rem] font-medium text-main hover:bg-main-pale"
          >
            How this works
          </a>
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="tint border-t border-line">
      <div className="mx-auto flex max-w-[83rem] flex-wrap justify-between gap-x-8 gap-y-2 px-4 py-6 text-sm text-quiet sm:px-6">
        <p>Made as a FileSure take-home project. Not an official FileSure or MCA service.</p>
        <p>Your numbers stay in your browser.</p>
      </div>
    </footer>
  )
}
