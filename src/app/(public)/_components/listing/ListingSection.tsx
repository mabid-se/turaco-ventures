import { Skeleton } from '@/app/_components/ui/skeleton'
import type { ReactNode } from 'react'

/** The card grid: one column on phones, two from sm, three from lg (mockups m1-06, m1-07). */
export const LISTING_GRID = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'

type ListingSectionProps = { title: string; isBusy?: boolean; children: ReactNode }

/** The results section of the hotels and transport pages, shared by every state (spec M1-05 AC-2, AC-4, AC-5). */
const ListingSection = ({ title, isBusy, children }: ListingSectionProps) => (
  <section aria-labelledby="results-title" aria-busy={isBusy} className="py-section pt-10 sm:pt-12">
    <div className="mx-auto w-full max-w-page px-gutter">
      <h2 id="results-title" className="text-h2">
        {title}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Prices are a guide. Your quote has the final price for your dates.
      </p>
      <div className="mt-8">{children}</div>
    </div>
  </section>
)

/** Three card skeletons while the list loads on an uncached visit (spec M1-05 AC-5); the third shows from lg. */
export const ListingSkeleton = ({ title, loading }: { title: string; loading: string }) => (
  <ListingSection title={title} isBusy>
    <span role="status" className="sr-only">
      {loading}
    </span>
    <div className={LISTING_GRID}>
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
  </ListingSection>
)

export default ListingSection
