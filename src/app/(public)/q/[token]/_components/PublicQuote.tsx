import StatusBadge, { type StatusTone } from '@/app/_components/shared/StatusBadge'
import type { components } from '@/lib/api/generated/schema'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'
import { cn } from '@/lib/utils'

import QuoteStatusNote from './QuoteStatusNote'
import QuoteTotal from './QuoteTotal'

type PublicQuote = components['schemas']['PublicQuoteDto']

/** The customer's words for each status (mockup `m4-05`: Valid and Declined, as approved). */
const BADGES: Record<PublicQuote['status'], { label: string; tone: StatusTone }> = {
  sent: { label: 'Valid', tone: 'info' },
  draft: { label: 'Draft', tone: 'secondary' },
  accepted: { label: 'Accepted', tone: 'success' },
  rejected: { label: 'Declined', tone: 'destructive' },
  expired: { label: 'Expired', tone: 'warning' },
}

const TYPE_LABELS: Record<PublicQuote['type'], string> = {
  trip: 'A trip',
  hotel: 'A hotel stay',
  transport: 'Transport',
  custom: 'A custom package',
}

const CARD = 'rounded-xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6'
// DESIGN.md Motion, content swap: the loaded quote fades in over the skeleton.
const FADE_IN = 'transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none'

const Fact = ({ label, value }: { label: string; value: string }) => (
  <div>
    <dt className="text-sm text-muted-foreground">{label}</dt>
    <dd className="font-semibold">{value}</dd>
  </div>
)

/**
 * A shared quotation (spec M4-06, mockup `m4-05`): only what the API sends, so no lead number, contact data, costs or
 * staff names can appear. Dates are calendar dates; every amount is the API's.
 */
const PublicQuote = ({ quote }: { quote: PublicQuote }) => {
  const badge = BADGES[quote.status]

  return (
    <>
      <section aria-labelledby="page-title" className="bg-inverse bg-topo text-inverse-foreground">
        <div className="mx-auto w-full max-w-page px-gutter pt-28 pb-10 lg:pt-32 lg:pb-12">
          <p className="text-xs font-semibold tracking-eyebrow text-inverse-foreground/75 uppercase">Your quotation</p>
          <h1 id="page-title" className="mt-2 flex flex-wrap items-center gap-3 text-h1 font-bold">
            <span className="tabular-nums">{quote.number}</span>
            <StatusBadge tone={badge.tone} label={badge.label} status={quote.status} />
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-inverse-foreground/90">
            Prepared for {quote.customerName} · issued {formatCalendarDate(quote.issuedOn)}
          </p>
        </div>
      </section>
      <div
        className={cn(
          'mx-auto grid w-full max-w-page gap-8 px-gutter pt-8 pb-section lg:grid-cols-end-96 lg:gap-12',
          FADE_IN,
        )}
      >
        <div className="grid min-w-0 content-start gap-6">
          <QuoteStatusNote quote={quote} />
          <section aria-labelledby="trip-title" className={CARD}>
            <h2 id="trip-title" className="text-h3">
              Your trip
            </h2>
            <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Fact label="Quotation for" value={TYPE_LABELS[quote.type]} />
              {quote.travelStartDate && <Fact label="Travel date" value={formatCalendarDate(quote.travelStartDate)} />}
              <Fact label="Prepared for" value={quote.customerName} />
              <Fact label="Valid until" value={formatCalendarDate(quote.validUntil)} />
            </dl>
          </section>
          <section aria-labelledby="services-title" className={CARD}>
            <h2 id="services-title" className="text-h3">
              What is included
            </h2>
            <ul className="mt-2 divide-y" aria-label="Services and prices">
              {quote.items.map((item, index) => (
                <li key={index} className="flex items-start justify-between gap-4 py-3">
                  <span className="min-w-0">
                    <span className="block font-semibold">{item.description}</span>
                    <span className="block text-sm text-muted-foreground tabular-nums">
                      {item.quantity} × {formatPKR(item.unitPrice)}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">{formatPKR(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
          </section>
          <section aria-label="Notes and terms" className={CARD}>
            {quote.notes && (
              <>
                <h2 className="text-h3">Notes</h2>
                <p className="mt-3 mb-8">{quote.notes}</p>
              </>
            )}
            <h2 id="terms-title" className="text-h3">
              Terms
            </h2>
            <ol
              aria-labelledby="terms-title"
              className="mt-3 grid list-decimal gap-2 pl-5 text-sm text-muted-foreground"
            >
              {quote.terms.map((term) => (
                <li key={term}>{term}</li>
              ))}
            </ol>
          </section>
        </div>
        <QuoteTotal quote={quote} />
      </div>
    </>
  )
}

export default PublicQuote
