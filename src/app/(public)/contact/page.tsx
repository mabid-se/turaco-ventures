import ContactDetails from '@/app/(public)/contact/_components/ContactDetails'
import ContactForm from '@/app/(public)/contact/_components/ContactForm'
import Breadcrumb from '@/app/_components/shared/Breadcrumb'
import { env } from '@/env'
import { CONTACT_PAGE_LINK, HOME_PAGE_LINK } from '@/lib/constants'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: 'Contact us | Turaco Ventures',
  description:
    'Contact Turaco Ventures on WhatsApp, by phone or with the contact form. Office in DHA Phase II, Islamabad, Pakistan.',
  alternates: { canonical: CONTACT_PAGE_LINK },
}

/**
 * The contact page (spec M1-02 AC-3), from the approved m1-10 mockup: the navy title band, the contact form and the
 * contact details. The server hands the form the Turnstile site key and whether this is a production build (AC-9).
 */
const ContactPage = () => (
  <>
    <section aria-labelledby="page-title" className="bg-inverse bg-topo text-inverse-foreground">
      <div className="mx-auto w-full max-w-page px-gutter pt-28 pb-10 lg:pt-32 lg:pb-12">
        <Breadcrumb items={[{ name: 'Home', link: HOME_PAGE_LINK }, { name: 'Contact' }]} />
        <h1 id="page-title" className="mt-2 max-w-3xl text-h1 font-bold">
          Contact us
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-inverse-foreground/90">
          Questions about a trip, a hotel or a group price? Message us on WhatsApp, call, or send a message below. A
          real person replies.
        </p>
      </div>
    </section>
    <div className="mx-auto grid w-full max-w-page gap-10 px-gutter pt-10 pb-section lg:grid-cols-end-96 lg:gap-14">
      <ContactForm siteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} isProduction={env.NODE_ENV === 'production'} />
      <ContactDetails />
    </div>
  </>
)

export default ContactPage
