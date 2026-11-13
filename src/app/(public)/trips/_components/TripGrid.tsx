'use client'

import CustomTripTile from '@/app/(public)/trips/_components/CustomTripTile'
import { TRIP_GRID } from '@/app/(public)/trips/_components/TripsSkeleton'
import TripCard, { type TripCardTrip } from '@/app/_components/shared/TripCard'
import { Button } from '@/app/_components/ui/button'
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll'
import { countLabel } from '@/lib/utils'
import { RotateCw } from 'lucide-react'

type TripGridProps = {
  trips: TripCardTrip[]
  /** How many trips match the filter: the status line's count. */
  total: number
  hasMore: boolean
  onMore: () => void
  isLoadingMore?: boolean
  loadMoreFailed?: boolean
}

/** The polite count for screen readers ("5 trips", spec M1-04 AC-3). */
export const TripCount = ({ count }: { count: number }) => (
  <p role="status" className="sr-only">
    {countLabel(count, 'trip')}
  </p>
)

/**
 * The trip cards with infinite scroll (spec M1-04 AC-3): more cards come when the visitor nears the end of the grid,
 * or with "Show more trips". The custom trip tile follows the last trip once every trip is shown.
 */
const TripGrid = ({ trips, total, hasMore, onMore, isLoadingMore = false, loadMoreFailed = false }: TripGridProps) => {
  const sentinel = useInfiniteScroll<HTMLDivElement>(onMore, {
    enabled: hasMore && !isLoadingMore && !loadMoreFailed,
    key: trips.length,
  })

  return (
    <>
      <TripCount count={total} />
      <ul className={TRIP_GRID}>
        {trips.map((trip) => (
          <li key={trip.id}>
            <TripCard trip={trip} showCategories />
          </li>
        ))}
        {!hasMore && (
          <li>
            <CustomTripTile />
          </li>
        )}
      </ul>
      {loadMoreFailed && (
        <div role="alert" className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm">
          <p className="font-semibold">We could not load more trips</p>
          <Button type="button" variant="outline" onClick={onMore}>
            <RotateCw aria-hidden="true" />
            Try again
          </Button>
        </div>
      )}
      {hasMore && !loadMoreFailed && (
        <div ref={sentinel} className="mt-8 flex justify-center">
          <Button type="button" variant="outline" size="lg" aria-busy={isLoadingMore} onClick={onMore}>
            {isLoadingMore ? 'Loading more trips' : 'Show more trips'}
          </Button>
        </div>
      )}
    </>
  )
}

export default TripGrid
