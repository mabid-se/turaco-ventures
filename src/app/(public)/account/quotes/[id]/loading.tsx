import { Skeleton } from '@/app/_components/ui/skeleton'

/** A quotation while it loads (spec M5-02, mockup `m5-02` detail loading): the band, the cards and the Total card. */
const MyQuoteLoading = () => (
  <div aria-busy="true">
    <span role="status" className="sr-only">
      Loading your quotation
    </span>
    <div className="min-h-72 bg-inverse bg-topo" />
    <div className="mx-auto grid w-full max-w-page gap-8 px-gutter pt-8 pb-section lg:grid-cols-end-96 lg:gap-12">
      <div className="grid content-start gap-6">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  </div>
)

export default MyQuoteLoading
