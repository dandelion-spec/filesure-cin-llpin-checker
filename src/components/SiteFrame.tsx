import { Check } from 'lucide-react'
import { VIEW_LINKS, VIEW_NAMES, VIEWS, type View } from '../hooks/useView'

/** The top bar: the brand on the left, the three views on the right. */
export function SiteHeader({ view, onSkip }: { view: View; onSkip: () => void }) {
  return (
    <header className="border-b border-line bg-panel">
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
      <div className="mx-auto flex max-w-[83rem] flex-wrap items-center justify-between gap-x-4 px-4 py-2.5 sm:px-6">
        <p className="flex items-center gap-2.5 text-lg font-semibold tracking-[-0.01em]">
          <span className="grid size-8 place-items-center rounded-lg bg-main text-on-main" aria-hidden>
            <Check size={18} strokeWidth={3} aria-hidden />
          </span>
          FileSure
        </p>
        <nav aria-label="Main" className="-mx-3 flex flex-wrap sm:mx-0 sm:gap-1">
          {VIEWS.map((name) => (
            <a
              key={name}
              href={VIEW_LINKS[name]}
              aria-current={name === view ? 'page' : undefined}
              className={`press inline-flex min-h-11 items-center rounded-xl px-3 text-[0.9375rem] font-medium text-main underline-offset-8 hover:bg-main-pale ${
                name === view ? 'underline decoration-2' : ''
              }`}
            >
              {VIEW_NAMES[name]}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter({ onHowItWorks }: { onHowItWorks: () => void }) {
  const link = 'inline-flex min-h-11 items-center font-medium text-main underline underline-offset-4 hover:text-main-dark'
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
            How this works
          </a>
          <a href={VIEW_LINKS.accessibility} className={link}>
            Accessibility
          </a>
        </nav>
      </div>
    </footer>
  )
}
