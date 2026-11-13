'use client'

import TripGrid, { TripCount } from '@/app/(public)/trips/_components/TripGrid'
import { TripSkeletonCards } from '@/app/(public)/trips/_components/TripsSkeleton'
import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import type { TripCardTrip } from '@/app/_components/shared/TripCard'
import { Button } from '@/app/_components/ui/button'
import { useTripPages } from '@/hooks/use-trip-pages'
import type { components } from '@/lib/api/generated/schema'
import { CUSTOM_TRIP_ITEM, TRIPS_SHOWN_PER_STEP } from '@/lib/constants'
import { matchesTripFilter, sortTrips, type TripFilterState } from '@/lib/trips'
import { ArrowRight, SearchX } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

type TripListPage = components['schemas']['PublicTripListResponseDto']

export const NoMatch = ({ onClear }: { onClear: () => void }) => (
  <>
    <TripCount count={0} />
    <EmptyState
      icon={<SearchX className="size-6" />}
      title="No trips match these filters"
      description="Try flexible dates or another kind of trip. We can also plan a private trip on the dates you want."
      action={
        <div className="flex flex-wrap justify-center gap-3">
          <Button type="button" variant="outline" onClick={onClear}>
            Clear filters
          </Button>
          <Button asChild variant="link">
            <Link href={CUSTOM_TRIP_ITEM.link}>
              Plan a custom trip <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      }
    />
  </>
)

type PageModeTripsProps = { trips: TripCardTrip[]; filter: TripFilterState; onClear: () => void }

/**
 * Fewer than 100 trips (spec M1-04 Decision Q1): filtered and sorted on the page, shown 12 at a time. The parent keys
 * it by the filter, so a new filter starts again at the top.
 */
export const PageModeTrips = ({ trips, filter, onClear }: PageModeTripsProps) => {
  const [shown, setShown] = useState(TRIPS_SHOWN_PER_STEP)
  const matching = sortTrips(
    trips.filter((trip) => matchesTripFilter(trip, filter)),
    filter.sort,
  )
  if (matching.length === 0) return <NoMatch onClear={onClear} />

  return (
    <TripGrid
      trips={matching.slice(0, shown)}
      total={matching.length}
      hasMore={shown < matching.length}
      onMore={() => setShown((count) => count + TRIPS_SHOWN_PER_STEP)}
    />
  )
}

type ApiModeTripsProps = { firstPage: TripListPage; filter: TripFilterState; onClear: () => void }

/** 100 trips or more (Decision Q1): the API filters and sorts, one page at a time (AC-4's API mode states). */
export const ApiModeTrips = ({ firstPage, filter, onClear }: ApiModeTripsProps) => {
  const pages = useTripPages(filter, firstPage)

  if (pages.isLoading) return <TripSkeletonCards />
  if (pages.isError) {
    return (
      <ErrorState
        title="We could not load trips"
        message="Check your connection and try again. You can also message us on WhatsApp for this week's departures."
        onRetry={pages.retry}
      />
    )
  }
  if (pages.trips.length === 0) return <NoMatch onClear={onClear} />

  return (
    <TripGrid
      trips={pages.trips}
      total={pages.total}
      hasMore={pages.hasMore}
      onMore={pages.loadMore}
      isLoadingMore={pages.isLoadingMore}
      loadMoreFailed={pages.loadMoreFailed}
    />
  )
}
