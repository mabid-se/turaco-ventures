'use client'

import { ArrowLeft, Eye, Plus, SearchX } from 'lucide-react'
import Link from 'next/link'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { TripRunStatus } from '@/app/admin/trip-runs/_components/TripRunRows'
import { type TripRunView as View, useTripRunTabs } from '@/hooks/use-expenses'
import { useTripRun, useTripRunSummary } from '@/hooks/use-trip-runs'
import { addExpenseLink, canSee, type Role, TRIP_RUNS_PAGE_LINK } from '@/lib/auth'
import { NO_EXPENSE_FILTERS } from '@/lib/expenses'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { isOnTripRun } from '@/lib/trip-run-staff'
import { type TripRun, tripRunDates } from '@/lib/trip-runs'

import TripRunActions from './TripRunActions'
import TripRunDetails from './TripRunDetails'
import TripRunStaff from './TripRunStaff'
import TripRunTabs from './TripRunTabs'

const BackLink = () => (
  <Link
    href={TRIP_RUNS_PAGE_LINK}
    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
  >
    <ArrowLeft aria-hidden="true" className="size-4" />
    Trip runs
  </Link>
)

const NotFound = () => (
  <EmptyState
    icon={<SearchX />}
    title="Trip run not found"
    description="It may have been archived, or the link is wrong."
    action={
      <Button asChild variant="outline">
        <Link href={TRIP_RUNS_PAGE_LINK}>All trip runs</Link>
      </Button>
    }
  />
)

const Loading = () => (
  <section aria-label="Loading the trip run" aria-busy="true" className="mt-2 grid gap-6">
    <Skeleton className="h-9 w-80 max-w-full" />
    <Skeleton className="h-4 w-64 max-w-full" />
    <Skeleton className="h-64 rounded-2xl lg:max-w-md" />
  </section>
)

/** "December 6th to 11th, 2026 · Farhan Malik · 6 people". */
const headerLine = (run: TripRun) => `${tripRunDates(run)} · ${run.customerName} · ${run.peopleCount} people`

const OVERVIEW: View = { tab: 'overview', filters: NO_EXPENSE_FILTERS, paymentPage: 1 }

type TripRunViewProps = {
  id: string
  role: Role
  /** The signed-in person (spec M6-04b AC-1). */
  userId: string
  /** The tab and Expenses filters from the URL (spec M6-04 AC-1, AC-4). */
  initial?: View
  /** Today on the Pakistan calendar, `YYYY-MM-DD`. */
  today?: string
}

/**
 * A trip run's page (spec M6-01 AC-7 to AC-11, mockup `m6-02`): the title, status and facts, the writers' actions,
 * the tabs as the role may see them and the Details card beside them. Sales reads no summary or expenses, so it gets
 * the Payments tab alone (M6-02 AC-10, M6-05 AC-1). The Staff card sits under Details (spec M6-09). "Add expense" opens the add form (spec M6-03 AC-1). The Expenses
 * tab is spec M6-04, the Payments tab spec M6-05.
 */
const TripRunView = ({ id, role, userId, initial = OVERVIEW, today = pakistanToday() }: TripRunViewProps) => {
  const run = useTripRun(id)
  const view = useTripRunTabs(initial)
  const showsSummary = canSee(role, 'trip-run-summary')
  const summary = useTripRunSummary(run.status === 'ready' ? run.run.id : null, showsSummary)

  if (run.status === 'not-found' || summary.status === 'not-found') return <NotFound />
  if (run.status === 'error') {
    return (
      <ErrorState
        title="We could not load this trip run"
        message="We could not reach the server. Please try again in a minute."
        onRetry={run.retry}
      />
    )
  }
  if (run.status === 'loading') {
    return (
      <>
        <BackLink />
        <Loading />
      </>
    )
  }

  const canWrite = canSee(role, 'trip-run-editing')
  // Spec M6-03 AC-1 (Q2 A) and M6-09 AC-8: operations only on a run they are on, and not once the Overview says no.
  const isOutsider = role === 'operations' && !isOnTripRun(run.run, userId)
  const canAdd = canSee(role, 'expense-adding') && summary.status !== 'forbidden' && !isOutsider
  return (
    <>
      <BackLink />
      <header className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-h2">{run.run.title}</h1>
            <TripRunStatus run={run.run} />
            {!canWrite && (
              <Badge variant="secondary">
                <Eye aria-hidden="true" />
                Read only
              </Badge>
            )}
          </div>
          <p className="mt-2 text-muted-foreground">{headerLine(run.run)}</p>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">{run.run.number}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canAdd && (
            <Button asChild>
              <Link href={addExpenseLink(run.run)}>
                <Plus aria-hidden="true" />
                Add expense
              </Link>
            </Button>
          )}
          {canWrite && <TripRunActions run={run.run} />}
        </div>
      </header>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-end-80">
        <TripRunTabs run={run.run} role={role} userId={userId} summary={summary} view={view} today={today} />
        <div className="grid content-start gap-6 lg:col-start-2 lg:row-start-1">
          <TripRunDetails run={run.run} />
          <TripRunStaff run={run.run} role={role} userId={userId} />
        </div>
      </div>
    </>
  )
}

export default TripRunView
