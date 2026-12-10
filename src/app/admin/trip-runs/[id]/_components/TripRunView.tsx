'use client'

import { ArrowLeft, Eye, SearchX } from 'lucide-react'
import Link from 'next/link'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { TripRunStatus } from '@/app/admin/trip-runs/_components/TripRunRows'
import { useTripRun } from '@/hooks/use-trip-runs'
import { canSee, type Role, TRIP_RUNS_PAGE_LINK } from '@/lib/auth'
import { type TripRun, tripRunDates } from '@/lib/trip-runs'

import TripRunActions from './TripRunActions'
import TripRunDetails from './TripRunDetails'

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

type TripRunViewProps = { id: string; role: Role }

/**
 * A trip run's page (spec M6-01 AC-7 to AC-11, mockup `m6-02` header): the title, status and facts, the writers'
 * actions and the Details card. The Overview, Expenses and Payments tabs come in web M6-02, M6-04 and M6-05.
 */
const TripRunView = ({ id, role }: TripRunViewProps) => {
  const run = useTripRun(id)

  if (run.status === 'not-found') return <NotFound />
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
        {canWrite && <TripRunActions run={run.run} />}
      </header>
      <div className="mt-6 lg:max-w-md">
        <TripRunDetails run={run.run} />
      </div>
    </>
  )
}

export default TripRunView
