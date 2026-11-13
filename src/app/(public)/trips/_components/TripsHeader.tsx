import Breadcrumb from '@/app/_components/shared/Breadcrumb'
import { HOME_PAGE_LINK } from '@/lib/constants'
import Image from 'next/image'

/** The trips band (spec M1-04 AC-1, mockup m1-04): a valley photo under a navy gradient, behind the header. */
const TripsHeader = () => (
  <section aria-labelledby="page-title" className="relative isolate overflow-hidden bg-inverse text-inverse-foreground">
    <Image
      src="/images/web/slide-valley.jpg"
      alt=""
      fill
      sizes="100vw"
      loading="eager"
      fetchPriority="high"
      className="-z-20 object-cover"
    />
    <span className="absolute inset-0 -z-10 bg-linear-to-t from-inverse via-inverse/70 to-inverse/40 lg:bg-linear-to-r lg:from-inverse/95 lg:via-inverse/60 lg:to-inverse/15" />
    <div className="mx-auto w-full max-w-page px-gutter pt-32 pb-24 lg:pt-40 lg:pb-28">
      <Breadcrumb items={[{ name: 'Home', link: HOME_PAGE_LINK }, { name: 'Trips' }]} />
      <p className="mt-2 font-heading text-3xl font-medium text-primary italic sm:text-4xl">Pack your bags</p>
      <h1 id="page-title" className="mt-1 max-w-3xl text-h1 font-bold">
        Trips across Pakistan
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-inverse-foreground/90">
        Weekly group departures from Lahore and Islamabad, and trips planned around your own dates. Prices are per
        person in PKR.
      </p>
    </div>
  </section>
)

export default TripsHeader
