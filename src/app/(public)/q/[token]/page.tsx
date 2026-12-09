import MessageBand from '@/app/(public)/_components/MessageBand'
import { Button } from '@/app/_components/ui/button'
import { getPublicQuote } from '@/lib/api/public'
import { SITE_NAME } from '@/lib/constants'
import { RotateCw } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import PublicQuote from './_components/PublicQuote'

// Spec M4-06 AC-8: drawn on every visit, so a replaced link never shows from a cache (the API also sends no-store).
export const dynamic = 'force-dynamic'

type QuotePageProps = { params: Promise<{ token: string }> }

const NOINDEX = { index: false, follow: false }

export async function generateMetadata({ params }: QuotePageProps): Promise<Metadata> {
  const { token } = await params
  const result = await getPublicQuote(token)
  const title = result.kind === 'quote' ? `Quotation ${result.quote.number}` : 'Quotation'
  // AC-9: never indexed; robots.txt also disallows /q/.
  return { title: `${title} | ${SITE_NAME}`, robots: NOINDEX }
}

/** The quotation behind a share link (spec M4-06), for anyone with the link, signed in or not. */
const QuotePage = async ({ params }: QuotePageProps) => {
  const { token } = await params
  const result = await getPublicQuote(token)
  if (result.kind === 'not-found') notFound()

  if (result.kind === 'too-many') {
    // AC-6: drawn here, not in error.tsx, so the wait message survives Next's hidden production errors.
    return (
      <MessageBand
        title="Too many requests"
        message="Please wait a minute, then load the page again."
        action={
          <Button asChild size="lg">
            <a href={`/q/${token}`}>
              <RotateCw aria-hidden="true" />
              Load again
            </a>
          </Button>
        }
      />
    )
  }

  return <PublicQuote quote={result.quote} />
}

export default QuotePage
