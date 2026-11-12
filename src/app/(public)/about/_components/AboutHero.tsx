import Breadcrumb from '@/app/_components/shared/Breadcrumb'
import { HOME_PAGE_LINK } from '@/lib/constants'
import Image from 'next/image'

/** The about hero (spec M1-02 AC-1): a group photo under a navy gradient, behind the transparent header. */
const AboutHero = () => (
  <section aria-labelledby="page-title" className="relative isolate overflow-hidden bg-inverse text-inverse-foreground">
    <Image src="/images/web/group-valley.jpg" alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
    <span className="absolute inset-0 -z-10 bg-linear-to-t from-inverse via-inverse/75 to-inverse/45" />
    <div className="mx-auto w-full max-w-page px-gutter pt-28 pb-14 lg:pt-36 lg:pb-20">
      <Breadcrumb items={[{ name: 'Home', link: HOME_PAGE_LINK }, { name: 'About' }]} />
      <p className="mt-6 text-xs font-semibold tracking-eyebrow text-primary uppercase">About Turaco Ventures</p>
      <h1 id="page-title" className="mt-2 max-w-3xl text-h1 font-bold">
        Mountains are calling you. We plan the way there.
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-inverse-foreground/90">
        A domestic tour company from Islamabad. We run group trips to the northern valleys and plan custom trips, hotels
        and transport across Pakistan.
      </p>
    </div>
  </section>
)

export default AboutHero
