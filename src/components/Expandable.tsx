import { useEffect, useState, type ReactNode } from 'react'

const CLOSE_MS = 180

interface ExpandableProps {
  open: boolean
  children: ReactNode
  /** Wraps the content in a full-width table row. */
  row?: boolean
}

/** Opens and closes smoothly. Closed content leaves the page once it has folded. */
export function Expandable({ open, children, row = false }: ExpandableProps) {
  const [present, setPresent] = useState(open)
  if (open && !present) setPresent(true)

  useEffect(() => {
    if (open) return
    const timer = setTimeout(() => setPresent(false), CLOSE_MS)
    return () => clearTimeout(timer)
  }, [open])

  if (!open && !present) return null
  const content = (
    <div
      inert={!open}
      className={`grid transition-[grid-template-rows,opacity] duration-[180ms] ease-out ${
        open ? 'animate-expand grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0'
      }`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
  return row ? (
    <tr>
      <td colSpan={9} className="p-0">
        {content}
      </td>
    </tr>
  ) : (
    content
  )
}
