import type { components } from '@/lib/api/generated/schema'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'
import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

import QuoteStatusNote from './QuoteStatusNote'
import QuoteTotal from './QuoteTotal'

/** What a customer may see of a quotation: the share link's answer, and the account's (with its id). */
export type QuoteView = components['schemas']['PublicQuoteDto']

const TYPE_LABELS: Record<QuoteView['type'], string> = {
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
 * A quotation below its band (spec M4-06, mockup `m4-05`; the account's copy in M5-02 AC-4): the status line, the
 * trip, the services, notes and terms, and the Total card, where `download` (the account's PDF button) goes first.
 * Only what the API sends, so no lead number, contact data, costs or staff names can appear; every amount is the API's.
 */
const QuoteContent = ({ quote, download }: { quote: QuoteView; download?: ReactNode }) => (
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
        <ol aria-labelledby="terms-title" className="mt-3 grid list-decimal gap-2 pl-5 text-sm text-muted-foreground">
          {quote.terms.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ol>
      </section>
    </div>
    <QuoteTotal quote={quote} download={download} />
  </div>
)

export default QuoteContent
