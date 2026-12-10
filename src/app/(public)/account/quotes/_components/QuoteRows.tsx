import QuoteStatusBadge from '@/app/_components/shared/QuoteStatusBadge'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/app/_components/ui/table'
import type { MyQuoteRow } from '@/hooks/use-account-overview'
import { myQuoteLink, QUOTE_TYPE_NAMES } from '@/lib/account'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'
import Link from 'next/link'

const COLUMNS = ['Number', 'For', 'Status', 'Issued', 'Travel date', 'Valid until'] as const

/** "Trip · travel December 24th, 2026", or the type alone when the quotation has no travel date. */
const cardLine = (quote: MyQuoteRow) => {
  const type = QUOTE_TYPE_NAMES[quote.type]
  if (!quote.travelStartDate) return type
  return `${type} · travel ${formatCalendarDate(quote.travelStartDate)}`
}

const TravelDate = ({ date }: { date: string | null }) => {
  if (!date) return <span className="text-muted-foreground">Not set</span>
  return <>{formatCalendarDate(date)}</>
}

/**
 * The customer's quotations (spec M5-02 AC-1, AC-2, mockup `m5-02`): a table from 1024 px, a card each below it. Both
 * open the quote's page; the status reads as on the public page.
 */
const QuoteRows = ({ quotes }: { quotes: MyQuoteRow[] }) => (
  <>
    <div className="hidden overflow-hidden rounded-2xl border bg-card shadow-sm lg:block">
      <Table>
        <TableCaption className="sr-only">Your quotations</TableCaption>
        <TableHeader>
          <TableRow>
            {COLUMNS.map((column) => (
              <TableHead key={column} scope="col">
                {column}
              </TableHead>
            ))}
            <TableHead scope="col" className="text-right">
              Total
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {quotes.map((quote) => (
            <TableRow key={quote.id}>
              <TableHead scope="row">
                <Link
                  href={myQuoteLink(quote.id)}
                  className="inline-flex min-h-11 items-center font-semibold tabular-nums underline-offset-4 hover:underline"
                >
                  {quote.number}
                </Link>
              </TableHead>
              <TableCell>{QUOTE_TYPE_NAMES[quote.type]}</TableCell>
              <TableCell>
                <QuoteStatusBadge status={quote.status} />
              </TableCell>
              <TableCell>{formatCalendarDate(quote.issuedOn)}</TableCell>
              <TableCell>
                <TravelDate date={quote.travelStartDate} />
              </TableCell>
              <TableCell>{formatCalendarDate(quote.validUntil)}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{formatPKR(quote.total)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    <ul className="grid grid-cols-1 gap-3 lg:hidden" aria-label="Your quotations">
      {quotes.map((quote) => (
        <li key={quote.id}>
          <Link
            href={myQuoteLink(quote.id)}
            className="block rounded-2xl border bg-card p-4 text-card-foreground shadow-sm transition duration-150 hover:bg-accent active:scale-98 motion-reduce:transition-none"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="font-semibold tabular-nums">{quote.number}</span>
              <QuoteStatusBadge status={quote.status} />
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">{cardLine(quote)}</span>
            <span className="mt-3 flex flex-wrap items-end justify-between gap-2">
              <span className="text-sm text-muted-foreground">Valid until {formatCalendarDate(quote.validUntil)}</span>
              <span className="font-heading text-xl font-bold tabular-nums">{formatPKR(quote.total)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  </>
)

export default QuoteRows
