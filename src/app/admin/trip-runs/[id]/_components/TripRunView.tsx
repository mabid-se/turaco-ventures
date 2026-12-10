'use client'

import { ArrowLeft, Eye, Plus, SearchX } from 'lucide-react'
import Link from 'next/link'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { TripRunStatus } from '@/app/admin/trip-runs/_components/TripRunRows'
import { type TripRunSummaryState, useTripRun, useTripRunSummary } from '@/hooks/use-trip-runs'
import { addExpenseLink, canSee, type Role, TRIP_RUNS_PAGE_LINK } from '@/lib/auth'
import { type TripRun, tripRunDates } from '@/lib/trip-runs'

import TripRunActions from './TripRunActions'
import TripRunDetails from './TripRunDetails'
import TripRunOverview from './TripRunOverview'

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

type OverviewTabsProps = { run: TripRun; summary: TripRunSummaryState }

/** Spec M6-02 AC-1 (Q1 A): the tab row with Overview alone; web M6-04 and M6-05 add Expenses and Payments. */
const OverviewTabs = ({ run, summary }: OverviewTabsProps) => (
  <div className="min-w-0 lg:col-start-1 lg:row-start-1">
    <div
      role="tablist"
      aria-label="Trip run"
      className="inline-flex max-w-full scrollbar-none gap-1 overflow-x-auto rounded-full bg-muted p-1"
    >
      <button
        type="button"
        role="tab"
        id="trip-run-tab-overview"
        aria-selected="true"
        aria-controls="trip-run-panel-overview"
        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-4 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-sm motion-reduce:transition-none"
      >
        Overview
      </button>
    </div>
    <div
      role="tabpanel"
      id="trip-run-panel-overview"
      aria-labelledby="trip-run-tab-overview"
      tabIndex={0}
      className="mt-5"
    >
      <TripRunOverview summary={summary} quotationNumber={run.quotation?.number ?? null} />
    </div>
  </div>
)

/** "December 6th to 11th, 2026 · Farhan Malik · 6 people". */
const headerLine = (run: TripRun) => `${tripRunDates(run)} · ${run.customerName} · ${run.peopleCount} people`

type TripRunViewProps = { id: string; role: Role }

/**
 * A trip run's page (spec M6-01 AC-7 to AC-11, mockup `m6-02`): the title, status and facts, the writers' actions,
 * the Overview tab (spec M6-02) and the Details card beside it. Sales reads no summary, so it gets the Details alone
 * (M6-02 AC-10). "Add expense" opens the add form (spec M6-03 AC-1). The Expenses and Payments tabs come in web M6-04
 * and M6-05.
 */
const TripRunView = ({ id, role }: TripRunViewProps) => {
  const run = useTripRun(id)
  const showsSummary = canSee(role, 'trip-run-summary')
  const summary = useTripRunSummary(id, showsSummary)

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
  // Spec M6-03 AC-1 (Q2 A): not once the Overview says the run is not theirs.
  const canAdd = canSee(role, 'expense-adding') && summary.status !== 'forbidden'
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
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canAdd && (
            <Button asChild>
              <Link href={addExpenseLink(id)}>
                <Plus aria-hidden="true" />
                Add expense
              </Link>
            </Button>
          )}
          {canWrite && <TripRunActions run={run.run} />}
        </div>
      </header>
      {!showsSummary && (
        <div className="mt-6 lg:max-w-md">
          <TripRunDetails run={run.run} />
        </div>
      )}
      {showsSummary && (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-end-80">
          <OverviewTabs run={run.run} summary={summary} />
          <div className="lg:col-start-2 lg:row-start-1">
            <TripRunDetails run={run.run} />
          </div>
        </div>
      )}
    </>
  )
}

export default TripRunView
