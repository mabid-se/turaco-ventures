import QuoteStatusBadge from '@/app/_components/shared/QuoteStatusBadge'
import type { MyQuoteRow } from '@/hooks/use-account-overview'
import { MY_QUOTES_PAGE_LINK, myQuoteLink, QUOTE_TYPE_NAMES } from '@/lib/account'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'
import { cn } from '@/lib/utils'
import Link from 'next/link'

export const CARD = 'flex flex-col rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6'
export const ROW_LINK =
  'mt-2 rounded-xl border transition duration-150 hover:bg-accent active:scale-98 motion-reduce:transition-none'

/** "Trip · travel December 24th, 2026", or only the type when the quotation has no travel date. */
const quoteLine = (quote: MyQuoteRow) => {
  const type = QUOTE_TYPE_NAMES[quote.type]
  if (!quote.travelStartDate) return type
  return `${type} · travel ${formatCalendarDate(quote.travelStartDate)}`
}

/** "Latest quote" (spec M5-01 AC-6): the newest quotation with its status, type, dates and the API's total. */
const LatestQuoteCard = ({ quote }: { quote: MyQuoteRow }) => (
  <section aria-labelledby="quote-title" className={CARD}>
    <div className="flex items-center justify-between gap-3">
      <h2 id="quote-title" className="font-sans text-lg font-semibold">
        Latest quote
      </h2>
      <Link
        href={MY_QUOTES_PAGE_LINK}
        className="inline-flex min-h-11 items-center text-sm font-semibold underline-offset-4 hover:underline"
      >
        All quotes
      </Link>
    </div>
    <Link href={myQuoteLink(quote.id)} className={cn(ROW_LINK, 'block p-4')}>
      <span className="flex items-center justify-between gap-2">
        <span className="font-semibold tabular-nums">{quote.number}</span>
        <QuoteStatusBadge status={quote.status} />
      </span>
      <span className="mt-1 block text-sm text-muted-foreground">{quoteLine(quote)}</span>
      <span className="mt-4 flex flex-wrap items-end justify-between gap-2">
        <span className="text-sm text-muted-foreground">Valid until {formatCalendarDate(quote.validUntil)}</span>
        <span className="font-heading text-2xl font-bold tabular-nums">{formatPKR(quote.total)}</span>
      </span>
    </Link>
  </section>
)

export default LatestQuoteCard
