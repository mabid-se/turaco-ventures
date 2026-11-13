import { Skeleton } from '@/app/_components/ui/skeleton'

/** The trip page while it loads on an uncached visit (spec M1-04 Error behavior): the band, photos and two blocks. */
const TripLoading = () => (
  <div aria-busy="true">
    <span role="status" className="sr-only">
      Loading trip
    </span>
    <div className="min-h-96 bg-inverse bg-topo" />
    <div className="mx-auto w-full max-w-page px-gutter pt-10">
      <Skeleton className="h-72 rounded-2xl" />
    </div>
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

export default TripLoading
