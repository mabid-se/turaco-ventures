import { Skeleton } from '@/app/_components/ui/skeleton'
import type { ReactNode } from 'react'

/** The results section, shared by every state of the list (spec M1-03 AC-4). */
export const DestinationsSection = ({ isBusy, children }: { isBusy?: boolean; children: ReactNode }) => (
  <section aria-labelledby="results-title" aria-busy={isBusy} className="py-section pt-10 sm:pt-12">
    <div className="mx-auto w-full max-w-page px-gutter">
      <h2 id="results-title" className="sr-only">
        Destinations
      </h2>
      {children}
    </div>
  </section>
)

/** The card grid of the list: one column on phones, two from sm, three from lg (mockup m1-02). */
export const DESTINATION_GRID = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'

/** Three card skeletons while the list loads on an uncached visit (spec M1-03 AC-4); the third shows from lg. */
const DestinationsSkeleton = () => (
  <DestinationsSection isBusy>
    <span role="status" className="sr-only">
      Loading destinations
    </span>
    <div className={DESTINATION_GRID}>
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
  </DestinationsSection>
)

export default DestinationsSkeleton
