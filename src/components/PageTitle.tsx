import type { ReactNode } from 'react'
import type { View } from '../hooks/useView'

/** The heading of the History and Accessibility pages. It takes the focus when the page opens. */
export function PageTitle({ view, title, children }: { view: View; title: string; children: ReactNode }) {
  return (
    <div>
      <h1
        id={`title-${view}`}
        tabIndex={-1}
        className="w-fit text-[clamp(1.75rem,8.4vw,2.5rem)] leading-tight font-semibold tracking-[-0.02em]"
      >
        {title}
      </h1>
      <div className="mt-3 max-w-[42rem] space-y-2">{children}</div>
    </div>
  )
}
