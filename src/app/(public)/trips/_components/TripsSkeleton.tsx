import { Skeleton } from '@/app/_components/ui/skeleton'
import type { ReactNode } from 'react'

/** The results section, shared by every state of the list (spec M1-04 AC-4). */
export const TripsSection = ({ isBusy, children }: { isBusy?: boolean; children: ReactNode }) => (
  <section aria-labelledby="results-title" aria-busy={isBusy} className="py-section pt-10 sm:pt-12">
    <div className="mx-auto w-full max-w-page px-gutter">
      <h2 id="results-title" className="sr-only">
        Trips
      </h2>
      {children}
    </div>
  </section>
)

/** The card grid of the list: one column on phones, two from sm, three from lg (mockup m1-04). */
export const TRIP_GRID = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'

/** Three card skeletons (spec M1-04 AC-4); the third shows from lg. Also the API mode's first-page state. */
export const TripSkeletonCards = () => (
  <div aria-busy="true">
    <span role="status" className="sr-only">
      Loading trips
    </span>
    <div className={TRIP_GRID}>
      {[0, 1, 2].map((index) => (
        <div key={index} className="overflow-hidden rounded-xl border bg-card last:hidden lg:last:block">
          <Skeleton className="aspect-4/3 rounded-none" />
          <div className="grid gap-3 p-5">
            <Skeleton className="h-6 w-3/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-10" />
          </div>
        </div>
      ))}
    </div>
  </div>
)

/** The list while it loads on an uncached visit (spec M1-04 AC-4). */
const TripsSkeleton = () => (
  <TripsSection isBusy>
    <TripSkeletonCards />
  </TripsSection>
)

export default TripsSkeleton
