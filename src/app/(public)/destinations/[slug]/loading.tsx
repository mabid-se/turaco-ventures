import { Skeleton } from '@/app/_components/ui/skeleton'

/** The destination page while it loads on an uncached visit (spec M1-03 Error behavior): the band and two blocks. */
const DestinationLoading = () => (
  <div aria-busy="true">
    <span role="status" className="sr-only">
      Loading destination
    </span>
    <div className="min-h-136 bg-inverse lg:min-h-160" />
    <div className="mx-auto grid w-full max-w-page gap-12 px-gutter py-section lg:grid-cols-end-88">
      <div className="grid content-start gap-4">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <Skeleton className="h-80 rounded-xl" />
    </div>
  </div>
)

export default DestinationLoading
