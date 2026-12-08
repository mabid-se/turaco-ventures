import { Skeleton } from '@/app/_components/ui/skeleton'

/** The quotation while it loads (spec M4-06 UI states): the band, the cards and the Total card as grey blocks. */
const QuoteLoading = () => (
  <div aria-busy="true">
    <span role="status" className="sr-only">
      Loading your quotation
    </span>
    <div className="min-h-64 bg-inverse bg-topo" />
    <div className="mx-auto grid w-full max-w-page gap-8 px-gutter pt-8 pb-section lg:grid-cols-end-96 lg:gap-12">
      <div className="grid content-start gap-6">
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
      <Skeleton className="h-80 rounded-xl" />
    </div>
  </div>
)

export default QuoteLoading
