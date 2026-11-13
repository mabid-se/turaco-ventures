import Breadcrumb from '@/app/_components/shared/Breadcrumb'
import { HOME_PAGE_LINK } from '@/lib/constants'
import Image from 'next/image'

type ListingBandProps = {
  /** The page name in the breadcrumb ("Hotels"). */
  crumb: string
  eyebrow: string
  title: string
  intro: string
  /** A placeholder photo from public/images/web, decorative (alt ""). */
  photo: string
}

/** The photo band of the hotels and transport pages (spec M1-05 AC-1, AC-3; mockups m1-06, m1-07), behind the header. */
const ListingBand = ({ crumb, eyebrow, title, intro, photo }: ListingBandProps) => (
  <section aria-labelledby="page-title" className="relative isolate overflow-hidden bg-inverse text-inverse-foreground">
    <Image src={photo} alt="" fill sizes="100vw" loading="eager" fetchPriority="high" className="-z-20 object-cover" />
    <span className="absolute inset-0 -z-10 bg-linear-to-t from-inverse via-inverse/70 to-inverse/40 lg:bg-linear-to-r lg:from-inverse/95 lg:via-inverse/60 lg:to-inverse/15" />
    <div className="mx-auto w-full max-w-page px-gutter pt-32 pb-24 lg:pt-40 lg:pb-28">
      <Breadcrumb items={[{ name: 'Home', link: HOME_PAGE_LINK }, { name: crumb }]} />
      <p className="mt-2 font-heading text-3xl font-medium text-primary italic sm:text-4xl">{eyebrow}</p>
      <h1 id="page-title" className="mt-1 max-w-3xl text-h1 font-bold">
        {title}
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-inverse-foreground/90">{intro}</p>
    </div>
  </section>
)

export default ListingBand
