import AudienceTiles from '@/app/(public)/_components/AudienceTiles'
import AboutCta from '@/app/(public)/about/_components/AboutCta'
import AboutHero from '@/app/(public)/about/_components/AboutHero'
import OurStory from '@/app/(public)/about/_components/OurStory'
import WhatWeOffer from '@/app/(public)/about/_components/WhatWeOffer'
import WhyTravelWithUs from '@/app/(public)/about/_components/WhyTravelWithUs'
import { PAGE_SEO, pageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'

// Spec M1-07 AC-1, AC-11: the search title and description, canonical URL and sharing card.
export const metadata: Metadata = pageMetadata(PAGE_SEO.about)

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
