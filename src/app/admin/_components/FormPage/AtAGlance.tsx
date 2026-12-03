'use client'

import { ChevronDown } from 'lucide-react'
import { type ReactNode, useId, useState } from 'react'

type AtAGlanceProps = {
  /** The one-line summary on the closed card below 1280 px ("TVN-001 · Hotel, Restaurant · Skardu"). */
  summary: string
  children: ReactNode
}

/**
 * The admin form page's "At a glance" panel (spec M3-02 AC-9; DESIGN.md "At a glance panel", mockups `m3-02` to
 * `m3-06`): sticky on the right from 1280 px; below that a card above the sections that opens with a tap.
 */
const AtAGlance = ({ summary, children }: AtAGlanceProps) => {
  const [isOpen, setOpen] = useState(false)
  const bodyId = useId()

  return (
    <aside aria-label="At a glance" className="mb-4 xl:sticky xl:top-24 xl:order-last xl:mb-0 xl:w-80 xl:shrink-0">
      <div className="rounded-2xl border bg-card text-card-foreground shadow-sm xl:max-h-viewport-md xl:overflow-y-auto">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={bodyId}
          onClick={() => setOpen((open) => !open)}
          className="group/glance flex min-h-12 w-full cursor-pointer items-center gap-3 px-4 text-left xl:hidden"
        >
          <span className="shrink-0 font-semibold">At a glance</span>{' '}
          <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{summary}</span>
          <ChevronDown
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-aria-expanded/glance:rotate-180 motion-reduce:transition-none"
          />
        </button>
        <h2 className="hidden px-4 pt-4 pb-2 font-sans text-base font-semibold xl:block">At a glance</h2>
        <div
          id={bodyId}
          data-state={isOpen ? 'open' : 'closed'}
          className="hidden border-t transition-opacity duration-300 data-[state=open]:block motion-reduce:transition-none xl:block xl:border-t-0 starting:opacity-0"
        >
          {children}
        </div>
      </div>
    </aside>
  )
}

/** One fact in the panel: a small term over its value. */
export const GlanceFact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div className="grid gap-0.5">
    <dt className="text-xs text-muted-foreground">{term}</dt>
    <dd className="text-sm font-semibold">{children}</dd>
  </div>
)

export default AtAGlance
