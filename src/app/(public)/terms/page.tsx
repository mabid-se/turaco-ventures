import LegalPage from '@/app/(public)/_components/LegalPage'
import { TERMS_SECTIONS, TERMS_UPDATED_ON } from '@/app/(public)/terms/_components/TermsSections'
import { PAGE_SEO, pageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'

// Spec M1-07 AC-1, AC-11: the search title and description, canonical URL and sharing card.
export const metadata: Metadata = pageMetadata(PAGE_SEO.terms)

/** The terms and conditions (spec M1-07 AC-10). Static: no API call. */
const TermsPage = () => (
  <LegalPage
    title="Terms and conditions"
    crumb="Terms"
    intro="The rules for quotes, bookings and travelling with Turaco Ventures. Please read them before you register."
    updatedOn={TERMS_UPDATED_ON}
    sections={TERMS_SECTIONS}
  />
)

export default TermsPage
