import QuoteForm, { QuoteFormFromUrl } from '@/app/(public)/request-quote/_components/QuoteForm'
import QuoteHeader from '@/app/(public)/request-quote/_components/QuoteHeader'
import QuoteHelp from '@/app/(public)/request-quote/_components/QuoteHelp'
import { env } from '@/env'
import { getQuoteOptions } from '@/lib/api/public'
import { REQUEST_QUOTE_PAGE_LINK } from '@/lib/constants'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// The lists come from the API; the prerendered page refreshes every five minutes (M1-01 Decision 1).
export const revalidate = 300

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: 'Request a quote | Turaco Ventures',
  description:
    'Tell us your trip, hotel or transport plans and get a quote in PKR on WhatsApp or by phone. Two minutes, no account, no payment.',
  alternates: { canonical: REQUEST_QUOTE_PAGE_LINK },
}

/**
 * The request-a-quote page (spec M1-06 AC-1), from the approved m1-08 mockup: the navy title band, the two-step form
 * and the help column. The lists load on the server; the form reads the link's prefill on the client, so its Suspense
 * fallback is the same form without prefill and the page stays static.
 */
const RequestQuotePage = async () => {
  const options = await getQuoteOptions()
  const formProps = {
    options,
    siteKey: env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    isProduction: env.NODE_ENV === 'production',
  }
  return (
    <>
      <QuoteHeader />
      <div className="mx-auto grid w-full max-w-page gap-10 px-gutter pt-10 pb-section lg:grid-cols-end-80 lg:gap-14">
        <Suspense fallback={<QuoteForm {...formProps} params={null} />}>
          <QuoteFormFromUrl {...formProps} />
        </Suspense>
        <QuoteHelp />
      </div>
    </>
  )
}

export default RequestQuotePage
