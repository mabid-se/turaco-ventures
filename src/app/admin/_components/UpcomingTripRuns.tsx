'use client'

import { ArrowRight, Compass } from 'lucide-react'
import Link from 'next/link'

import ErrorState from '@/app/_components/shared/ErrorState'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { useUpcomingTripRuns } from '@/hooks/use-admin-dashboard'
import { upcomingTripRunsLink } from '@/lib/trip-runs'

type CardProps = { count: number; today: string }

/** "Upcoming trip runs" (spec M6-01 AC-12, mockup `m2-07`): the API's count of planned runs from today, as a link. */
export const UpcomingTripRunsCard = ({ count, today }: CardProps) => (
  <Link
    href={upcomingTripRunsLink(today)}
    className="flex flex-col rounded-2xl border bg-card p-5 text-card-foreground shadow-sm transition hover:bg-accent/40 active:scale-98 motion-reduce:transition-none"
  >
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="grid size-10 place-items-center rounded-full bg-success text-success-foreground"
      >
        <Compass className="size-5" />
      </span>
      <h2 className="font-sans text-sm font-semibold">Upcoming trip runs</h2>
    </div>
    <span className="mt-6 text-5xl font-bold tabular-nums">{count}</span>
    <span className="mt-1 text-sm text-muted-foreground">Planned, from today</span>
    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
      View trip runs
      <ArrowRight className="size-4" aria-hidden="true" />
    </span>
  </Link>
)

/**
 * The dashboard of operations and accounts (spec M6-01 AC-12, Q4 A): they have no lead access (M2-04 AC-8), so the
 * card stands alone, with its loading and error states. No lead data is asked for.
 */
const UpcomingTripRuns = ({ today }: { today: string }) => {
  const upcoming = useUpcomingTripRuns()

  if (upcoming.isError) {
    return (
      <div className="lg:col-span-3">
        <ErrorState
          title="We could not load the dashboard"
          message="Check your connection and try again."
          onRetry={() => void upcoming.refetch()}
        />
      </div>
    )
  }
  if (upcoming.data === undefined) return <Skeleton aria-hidden="true" className="h-52 rounded-2xl" />
  return <UpcomingTripRunsCard count={upcoming.data} today={today} />
}

export default UpcomingTripRuns
