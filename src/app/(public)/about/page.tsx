import AudienceTiles from '@/app/(public)/_components/AudienceTiles'
import AboutCta from '@/app/(public)/about/_components/AboutCta'
import AboutHero from '@/app/(public)/about/_components/AboutHero'
import OurStory from '@/app/(public)/about/_components/OurStory'
import WhatWeOffer from '@/app/(public)/about/_components/WhatWeOffer'
import WhyTravelWithUs from '@/app/(public)/about/_components/WhyTravelWithUs'
import { env } from '@/env'
import { ABOUT_PAGE_LINK } from '@/lib/constants'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: 'About us | Turaco Ventures',
  description:
    'Turaco Ventures is a domestic tour company from Islamabad: group trips to the northern valleys, custom trips, hotels and transport across Pakistan.',
  alternates: { canonical: ABOUT_PAGE_LINK },
}

/**
 * The about page (spec M1-02 AC-1), from the approved m1-11 mockup. Static: no API call. The mockup's figures section
 * waits for the owner's real numbers (Decision 4).
 */
const AboutPage = () => (
  <>
    <AboutHero />
    <OurStory />
    <WhatWeOffer />
    <AudienceTiles />
    <WhyTravelWithUs />
    <AboutCta />
  </>
)

export default AboutPage
