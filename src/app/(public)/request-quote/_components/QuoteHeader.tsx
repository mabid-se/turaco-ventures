import Breadcrumb from '@/app/_components/shared/Breadcrumb'
import { HOME_PAGE_LINK } from '@/lib/constants'

/** The navy title band of the request-a-quote page (spec M1-06 AC-1, mockup m1-08), under the overlay header. */
const QuoteHeader = () => (
  <section aria-labelledby="page-title" className="bg-inverse bg-topo text-inverse-foreground">
    <div className="mx-auto w-full max-w-page px-gutter pt-28 pb-10 lg:pt-32 lg:pb-12">
      <Breadcrumb items={[{ name: 'Home', link: HOME_PAGE_LINK }, { name: 'Request a quote' }]} />
      <h1 id="page-title" className="mt-2 max-w-3xl text-h1 font-bold">
        Request a quote
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-inverse-foreground/90">
        Tell us what you need. It takes about two minutes, needs no account and costs nothing. We reply on WhatsApp or
        by phone.
      </p>
    </div>
  </section>
)

export default QuoteHeader
