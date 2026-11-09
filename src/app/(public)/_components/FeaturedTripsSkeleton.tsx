import { FeaturedTripsFrame } from '@/app/(public)/_components/FeaturedTrips'
import { Skeleton } from '@/app/_components/ui/skeleton'

// Four cards on desktop, two on phones (the last two hide below sm), as in the mockup.
const CARDS = [{ phone: true }, { phone: true }, { phone: false }, { phone: false }]

/** The featured trips while the server loads them (spec M1-01 AC-7), the Suspense fallback on the page. */
const FeaturedTripsSkeleton = () => (
  <FeaturedTripsFrame isBusy>
    <span role="status" className="sr-only">
      Loading trips
    </span>
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {CARDS.map((card, index) => (
        <div
          key={index}
          data-phone={card.phone}
          className="overflow-hidden rounded-xl border bg-card shadow-sm data-[phone=false]:hidden sm:data-[phone=false]:block"
        >
          <Skeleton className="aspect-4/3 rounded-none" />
          <div className="grid gap-3 p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-10" />
          </div>
        </div>
      ))}
    </div>
  </FeaturedTripsFrame>
)

export default FeaturedTripsSkeleton
