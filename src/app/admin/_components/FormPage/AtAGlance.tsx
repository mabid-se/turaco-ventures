'use client'

import { Check, ChevronDown, Circle } from 'lucide-react'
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

/** "Ready for the website": what the page still needs before it is published (spec M3-03 AC-11, M3-04 AC-10). */
export const ReadyChecks = ({ checks }: { checks: { label: string; done: boolean }[] }) => (
  <div className="grid gap-2 border-t px-4 py-3">
    <h3 id="ready-checks" className="text-sm font-semibold">
      Ready for the website
    </h3>
    <ul aria-labelledby="ready-checks" className="grid gap-1.5">
      {checks.map((check) => (
        <li key={check.label} data-done={check.done} className="group/check flex items-start gap-2 text-sm">
          <Check
            aria-hidden="true"
            className="mt-0.5 hidden size-4 shrink-0 text-success group-data-[done=true]/check:block"
          />
          <Circle
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-muted-foreground group-data-[done=true]/check:hidden"
          />
          {check.label}
          <span className="sr-only">: {check.done ? 'done' : 'not yet'}</span>
        </li>
      ))}
    </ul>
  </div>
)

export default AtAGlance
