import DownloadQuotePdf from '@/app/(public)/_components/quote/DownloadQuotePdf'
import QuoteContent from '@/app/(public)/_components/quote/QuoteContent'
import QuoteStatusBadge from '@/app/_components/shared/QuoteStatusBadge'
import { getMyQuote } from '@/lib/api/me'
import { requireCustomer } from '@/lib/auth/signed-in'
import { myQuoteLink, QUOTE_TYPE_NAMES } from '@/lib/account'
import { SITE_NAME } from '@/lib/constants'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import AccountBand from '../../_components/AccountBand'
import AllQuotesLink from '../_components/AllQuotesLink'

type MyQuotePageProps = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: MyQuotePageProps): Promise<Metadata> {
  const quote = await getMyQuote((await params).id)
  return { title: `${quote ? `Quotation ${quote.number}` : 'Quotation'} | ${SITE_NAME}` }
}

/**
 * One of the customer's quotations (spec M5-02 AC-4 to AC-7, mockup `m5-02` detail): the public quote's content in the
 * account frame, with Download PDF. Not theirs, a draft or unknown shows "Quote not found" (AC-10). An
 * older long-id link goes on to the quote's number (spec M9-02 AC-3).
 */
const MyQuotePage = async ({ params }: MyQuotePageProps) => {
  await requireCustomer()
  const { id } = await params
  const quote = await getMyQuote(id)
  if (!quote) notFound()
  if (id !== quote.number) redirect(myQuoteLink(quote))

  return (
    <>
      <AccountBand
        back={<AllQuotesLink variant="outline-inverse" className="mb-4" />}
        title={
          <>
            <span className="min-w-0 wrap-break-word">{quote.title}</span>
            <QuoteStatusBadge status={quote.status} />
          </>
        }
        intro={`${quote.number} · ${QUOTE_TYPE_NAMES[quote.type]} · issued ${formatCalendarDate(quote.issuedOn)}`}
      />
      <QuoteContent quote={quote} download={<DownloadQuotePdf id={quote.id} number={quote.number} />} />
    </>
  )
}

export default MyQuotePage
