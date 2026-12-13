'use client'

import type { KeyboardEvent } from 'react'

import type { useTripRunTabs } from '@/hooks/use-expenses'
import type { TripRunSummaryState } from '@/hooks/use-trip-runs'
import { type AdminArea, canSee, type Role } from '@/lib/auth'
import type { TripRunTab } from '@/lib/trip-run-tabs'
import type { TripRun } from '@/lib/trip-runs'

import TripRunExpenses from './TripRunExpenses'
import TripRunOverview from './TripRunOverview'
import TripRunPayments from './TripRunPayments'

/** Each tab and the area that opens it: sales has only Payments, operations no Payments (spec M6-05 AC-1). */
const TABS: { tab: TripRunTab; label: string; area: AdminArea }[] = [
  { tab: 'overview', label: 'Overview', area: 'trip-run-summary' },
  { tab: 'expenses', label: 'Expenses', area: 'expenses' },
  { tab: 'payments', label: 'Payments', area: 'payments' },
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
 * The run's tabs (spec M6-02 AC-1, M6-04 AC-1, M6-05 AC-1, mockup `m6-02`): Overview, Expenses and Payments, as the
 * role may see them; a tab the role lacks opens the first it has. The arrow keys move between the tabs, and only the
 * chosen panel is drawn.
 */
const TripRunTabs = ({ run, role, userId, summary, view, today }: TripRunTabsProps) => {
  const tabs = TABS.filter((item) => canSee(role, item.area))
  const open = tabs.some((item) => item.tab === view.tab) ? view.tab : tabs[0]!.tab
  // Only the chosen tab is in the Tab order and names its panel; the others are reached with the arrow keys.
  const tabProps = (tab: TripRunTab) =>
    tab === open ? { tabIndex: 0, 'aria-controls': `trip-run-panel-${tab}` } : { tabIndex: -1 }
  const move = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = ARROW_STEPS[event.key]
    if (!step) return
    const index = tabs.findIndex((item) => item.tab === open)
    const next = tabs[(index + step + tabs.length) % tabs.length]!
    view.openTab(next.tab)
    document.getElementById(`trip-run-tab-${next.tab}`)?.focus()
  }

  return (
    <div className="min-w-0 lg:col-start-1 lg:row-start-1">
      <div
        role="tablist"
        aria-label="Trip run"
        className="inline-flex max-w-full scrollbar-none gap-1 overflow-x-auto rounded-full bg-muted p-1"
      >
        {tabs.map(({ tab, label }) => (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`trip-run-tab-${tab}`}
            aria-selected={open === tab}
            {...tabProps(tab)}
            onClick={() => view.openTab(tab)}
            onKeyDown={move}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-sm motion-reduce:transition-none"
          >
            {label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`trip-run-panel-${open}`}
        aria-labelledby={`trip-run-tab-${open}`}
        tabIndex={0}
        className="mt-5 transition-opacity duration-150 motion-reduce:transition-none starting:opacity-0"
        key={open}
      >
        {open === 'overview' && <TripRunOverview summary={summary} quotationNumber={run.quotation?.number ?? null} />}
        {open === 'expenses' && (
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
        {open === 'payments' && (
          <TripRunPayments run={run} role={role} page={view.paymentPage} onPageChange={view.setPaymentPage} />
        )}
      </div>
    </div>
  )
}

export default TripRunTabs
