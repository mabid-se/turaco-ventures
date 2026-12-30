import type { components } from '@/lib/api/generated/schema'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { personsLabel } from '@/lib/leads'
import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

import { CARD, QuoteDays, QuoteLines } from './QuotePlan'
import QuoteStatusNote from './QuoteStatusNote'
import QuoteTotal from './QuoteTotal'

/** What a customer may see of a quotation: the share link's answer, and the account's (with its id). */
export type QuoteView = components['schemas']['PublicQuoteDto']

// DESIGN.md Motion, content swap: the loaded quote fades in over the skeleton.
const FADE_IN = 'transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none'

const Fact = ({ label, value }: { label: string; value: string | null }) => {
  if (!value) return null
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="font-semibold wrap-break-word">{value}</dd>
    </div>
  )
}

const GuestDetails = ({ quote }: { quote: QuoteView }) => (
  <section aria-labelledby="guest-title" className={CARD}>
    <h2 id="guest-title" className="text-h3">
      Guest details
    </h2>
    <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
      <Fact label="Guest" value={quote.customerName} />
      <Fact label="Expected departure" value={quote.travelStartDate && formatCalendarDate(quote.travelStartDate)} />
      <Fact label="Departing from" value={quote.departureCity} />
      <Fact
        label="Persons"
        value={quote.adults === null ? null : personsLabel(quote.adults, quote.children ?? 0, ' + ')}
      />
      <Fact label="Valid until" value={formatCalendarDate(quote.validUntil)} />
    </dl>
  </section>
)

const NotesAndTerms = ({ quote }: { quote: QuoteView }) => (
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
        <li key={term} className="wrap-break-word">
          {term}
        </li>
      ))}
    </ol>
  </section>
)

/** The API's closing words; the last line is the name. */
const Closing = ({ text }: { text: string }) => {
  const lines = text.split('\n')
  return (
    <div>
      {lines.slice(0, -1).map((line) => (
        <p key={line} className="text-lg">
          {line}
        </p>
      ))}
      <p className="mt-2 font-heading text-lg font-semibold">{lines.at(-1)}</p>
    </div>
  )
}

/**
 * A quotation below its band (spec M4-06, M9-10 AC-9, mockup `m4-05`; the account's copy in M5-02 AC-4), in the order
 * of the PDF: guest details, welcome, days, included and not included, total, notes, terms and closing words. An empty
 * part has no heading. From 1024 px the Total card stays beside it, where `download` (the account's PDF button) goes
 * first. Only what the API sends, so no lead number, contact data, costs, service prices or staff names can appear.
 */
const QuoteContent = ({ quote, download }: { quote: QuoteView; download?: ReactNode }) => (
  <div
    className={cn(
      'mx-auto grid w-full max-w-page grid-cols-1 gap-6 px-gutter pt-8 pb-section lg:grid-cols-end-96 lg:gap-x-12',
      FADE_IN,
    )}
  >
    <div className="grid min-w-0 content-start gap-6">
      <QuoteStatusNote quote={quote} />
      <GuestDetails quote={quote} />
      <p className="max-w-2xl text-lg">{quote.welcome}</p>
      <QuoteDays days={quote.days} />
      <QuoteLines inclusions={quote.inclusions} />
    </div>
    <QuoteTotal quote={quote} download={download} />
    <div className="grid min-w-0 content-start gap-6 lg:col-start-1">
      <NotesAndTerms quote={quote} />
      <Closing text={quote.closing} />
    </div>
  </div>
)

export default QuoteContent
