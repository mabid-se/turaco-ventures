import QuoteContent, { type QuoteView } from '@/app/(public)/_components/quote/QuoteContent'
import QuoteStatusBadge from '@/app/_components/shared/QuoteStatusBadge'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'

/**
 * A shared quotation (spec M4-06, mockup `m4-05`): the navy band with the number, title (M9-10), status and who it is for, then the
 * quote content the account's quote page shares (M5-02). Dates are calendar dates.
 */
const PublicQuote = ({ quote }: { quote: QuoteView }) => (
  <>
    <section aria-labelledby="page-title" className="bg-inverse bg-topo text-inverse-foreground">
      <div className="mx-auto w-full max-w-page px-gutter pt-28 pb-10 lg:pt-32 lg:pb-12">
        <p className="text-xs font-semibold tracking-eyebrow text-inverse-foreground/75 uppercase">
          {`Your quotation · ${quote.number}`}
        </p>
        <h1 id="page-title" className="mt-2 flex flex-wrap items-center gap-3 text-h1 font-bold">
          <span className="min-w-0 wrap-break-word">{quote.title}</span>
          <QuoteStatusBadge status={quote.status} />
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-inverse-foreground/90">
          Prepared for {quote.customerName} · issued {formatCalendarDate(quote.issuedOn)}
        </p>
      </div>
    </section>
    <QuoteContent quote={quote} />
  </>
)

export default PublicQuote
