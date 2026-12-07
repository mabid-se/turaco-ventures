import QuoteFormCard, { QuoteFormFromUrl } from '@/app/(public)/request-quote/_components/QuoteFormCard'
import QuoteHeader from '@/app/(public)/request-quote/_components/QuoteHeader'
import QuoteHelp from '@/app/(public)/request-quote/_components/QuoteHelp'
import { env } from '@/env'
import { getQuoteOptions } from '@/lib/api/public'
import { PAGE_SEO, pageMetadata } from '@/lib/seo'
import type { Metadata } from 'next'
import { Suspense } from 'react'

// The lists come from the API; the prerendered page refreshes every five minutes (M1-01 Decision 1).
export const revalidate = 300

// Spec M1-07 AC-1, AC-11: the search title and description, canonical URL and sharing card.
export const metadata: Metadata = pageMetadata(PAGE_SEO.requestQuote)

/**
 * The request-a-quote page (spec M1-06 AC-1, M4-07 AC-9), from the approved m4-07 mockup: the navy title band, the
 * four-step quick quote and the help column. The lists load on the server; the form reads the link's item on the
 * client, so its Suspense fallback is the same form without it and the page stays static.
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
        <Suspense fallback={<QuoteFormCard {...formProps} params={null} />}>
          <QuoteFormFromUrl {...formProps} />
        </Suspense>
        <QuoteHelp />
      </div>
    </>
  )
}

export default RequestQuotePage
