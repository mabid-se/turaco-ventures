'use client'

import type { KeyboardEvent } from 'react'

import type { useTripRunTabs } from '@/hooks/use-expenses'
import type { TripRunSummaryState } from '@/hooks/use-trip-runs'
import type { Role } from '@/lib/auth'
import type { TripRunTab } from '@/lib/expenses'
import type { TripRun } from '@/lib/trip-runs'

import TripRunExpenses from './TripRunExpenses'
import TripRunOverview from './TripRunOverview'

const TABS: { tab: TripRunTab; label: string }[] = [
  { tab: 'overview', label: 'Overview' },
  { tab: 'expenses', label: 'Expenses' },
]
const ARROW_STEPS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 }

type TripRunTabsProps = {
  run: TripRun
  role: Role
  userId: string
  summary: TripRunSummaryState
  view: ReturnType<typeof useTripRunTabs>
  today: string
}

/** The whole run's count and amount for the Expenses headline, once the summary has loaded (spec M6-04 AC-2). */
const totalsOf = (summary: TripRunSummaryState) =>
  summary.status === 'ready' ? { expenseCount: summary.summary.expenseCount, spent: summary.summary.spent } : null

/**
 * The run's tabs (spec M6-02 AC-1, M6-04 AC-1, mockup `m6-02`): Overview and Expenses; web M6-05 adds Payments. The
 * arrow keys move between the tabs, and only the chosen panel is drawn.
 */
const TripRunTabs = ({ run, role, userId, summary, view, today }: TripRunTabsProps) => {
  // Only the chosen tab is in the Tab order and names its panel; the others are reached with the arrow keys.
  const tabProps = (tab: TripRunTab) =>
    tab === view.tab ? { tabIndex: 0, 'aria-controls': `trip-run-panel-${tab}` } : { tabIndex: -1 }
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = ARROW_STEPS[event.key]
    if (!step) return
    const index = TABS.findIndex((item) => item.tab === view.tab)
    const next = TABS[(index + step + TABS.length) % TABS.length]!
    view.openTab(next.tab)
    document.getElementById(`trip-run-tab-${next.tab}`)?.focus()
  }

  return (
    <div className="min-w-0 lg:col-start-1 lg:row-start-1">
      <div
        role="tablist"
        aria-label="Trip run"
        onKeyDown={move}
        className="inline-flex max-w-full scrollbar-none gap-1 overflow-x-auto rounded-full bg-muted p-1"
      >
        {TABS.map(({ tab, label }) => (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`trip-run-tab-${tab}`}
            aria-selected={view.tab === tab}
            {...tabProps(tab)}
            onClick={() => view.openTab(tab)}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-sm motion-reduce:transition-none"
          >
            {label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`trip-run-panel-${view.tab}`}
        aria-labelledby={`trip-run-tab-${view.tab}`}
        tabIndex={0}
        className="mt-5 transition-opacity duration-150 motion-reduce:transition-none starting:opacity-0"
        key={view.tab}
      >
        {view.tab === 'overview' && (
          <TripRunOverview summary={summary} quotationNumber={run.quotation?.number ?? null} />
        )}
        {view.tab === 'expenses' && (
          <TripRunExpenses
            run={run}
            role={role}
            userId={userId}
            totals={totalsOf(summary)}
            filters={view.filters}
            onFiltersChange={view.setFilters}
            today={today}
          />
        )}
      </div>
    </div>
  )
}

export default TripRunTabs
