import { DESTINATION_GRID, FeaturedDestinationsFrame } from '@/app/(public)/_components/FeaturedDestinations'
import { Skeleton } from '@/app/_components/ui/skeleton'

/** The featured destinations while the server loads them (spec M1-01 AC-8), the Suspense fallback on the page. */
const FeaturedDestinationsSkeleton = () => (
  <FeaturedDestinationsFrame isBusy>
    <span role="status" className="sr-only">
      Loading destinations
    </span>
    <div className={DESTINATION_GRID}>
      {[1, 2, 3, 4, 5].map((tile) => (
        <Skeleton key={tile} className="size-full rounded-2xl first:col-span-2 first:row-span-2" />
      ))}
    </div>
  </FeaturedDestinationsFrame>
)

export default FeaturedDestinationsSkeleton
