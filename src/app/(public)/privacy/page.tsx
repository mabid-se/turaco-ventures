import LegalPage from '@/app/(public)/_components/LegalPage'
import { PRIVACY_SECTIONS, PRIVACY_UPDATED_ON } from '@/app/(public)/privacy/_components/PrivacySections'
import { PAGE_SEO, pageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'

// Spec M1-07 AC-1, AC-11: the search title and description, canonical URL and sharing card.
export const metadata: Metadata = pageMetadata(PAGE_SEO.privacy)

/** The privacy policy (spec M1-07 AC-9). Static: no API call. */
const PrivacyPage = () => (
  <LegalPage
    title="Privacy policy"
    crumb="Privacy policy"
    intro="What we collect when you ask us for a quote or travel with us, why, who sees it and how to change or delete it."
    updatedOn={PRIVACY_UPDATED_ON}
    sections={PRIVACY_SECTIONS}
  />
)

export default PrivacyPage
