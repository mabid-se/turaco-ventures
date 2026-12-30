import ErrorState from '@/app/_components/shared/ErrorState'
import { Skeleton } from '@/app/_components/ui/skeleton'

export const CostsLoading = () => (
  <section aria-label="Loading the costs" aria-busy="true">
    <Skeleton className="h-11 w-60 rounded-2xl" />
    <Skeleton className="mt-6 h-28 rounded-2xl" />
    <div className="mt-8 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
      <Skeleton className="h-96 rounded-2xl" />
      <Skeleton className="h-96 rounded-2xl" />
      <Skeleton className="h-96 rounded-2xl" />
    </div>
  </section>
)

export const CostsError = ({ onRetry }: { onRetry: () => void }) => (
  <ErrorState
    title="We could not load the costs"
    message="We could not reach the server. Please try again in a minute."
    onRetry={onRetry}
  />
)
