'use client'

import { openConsent } from '@/hooks/use-consent'

/** The button's id: it gets focus back when the card it opened closes (spec M7-10 AC-6). */
export const PRIVACY_CHOICES_BUTTON_ID = 'privacy-choices'

/**
 * "Privacy choices" in the footer's legal links, for every visitor (spec M7-10 AC-6, Q1 B): it opens the privacy choice
 * card with the current choice marked. A button, because it opens something on this page.
 */
const PrivacyChoicesButton = ({ className }: { className?: string }) => (
  <button id={PRIVACY_CHOICES_BUTTON_ID} type="button" className={className} onClick={openConsent}>
    Privacy choices
  </button>
)

export default PrivacyChoicesButton
