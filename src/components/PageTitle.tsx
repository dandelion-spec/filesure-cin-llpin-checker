import type { ReactNode } from 'react'
import type { View } from '../hooks/useView'

/** The heading of the History and Accessibility pages. It takes the focus when the page opens. */
export function PageTitle({ view, title, children }: { view: View; title: string; children: ReactNode }) {
  return (
    <div className="page-title">
      <h1
        id={`title-${view}`}
        tabIndex={-1}
        className="w-fit font-display text-[clamp(min(2rem,13vw),9vw,3.25rem)] leading-tight font-medium text-main tracking-[-0.02em]"
      >
        {title}
      </h1>
      <div className="gold-rule" aria-hidden />
      <div className="mt-4 max-w-[42rem] space-y-2">{children}</div>
    </div>
  )
}
