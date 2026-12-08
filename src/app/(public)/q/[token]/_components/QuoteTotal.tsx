import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import type { components } from '@/lib/api/generated/schema'
import { CALL_LINK, CALL_NUMBER, quoteWhatsAppLink } from '@/lib/constants'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'
import { Phone } from 'lucide-react'

type PublicQuote = components['schemas']['PublicQuoteDto']

/**
 * The Total card (spec M4-06 AC-2, AC-4): the API's subtotal, discount and total, never added up here, then WhatsApp
 * with the quote number and the call number. Sticky beside the services from 1024 px.
 */
const QuoteTotal = ({ quote }: { quote: PublicQuote }) => (
  <aside aria-labelledby="total-title" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
    <div className="rounded-xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
      <h2 id="total-title" className="text-h3">
        Total
      </h2>
      <dl className="mt-4 grid gap-2">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="tabular-nums">{formatPKR(quote.subtotal)}</dd>
        </div>
        {quote.discount > 0 && (
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Discount</dt>
            <dd className="tabular-nums">- {formatPKR(quote.discount)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-3 border-t pt-3">
          <dt className="font-semibold">Total</dt>
          <dd className="text-h2 tabular-nums">{formatPKR(quote.total)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-muted-foreground">
        Prices in Pakistani rupees. Valid until {formatCalendarDate(quote.validUntil)}.
      </p>
      <div className="mt-6 grid gap-3">
        <Button asChild variant="whatsapp" size="lg" className="w-full">
          <a href={quoteWhatsAppLink(quote.number)}>
            <WhatsAppIcon />
            Ask on WhatsApp
          </a>
        </Button>
        <Button asChild variant="outline" size="lg" className="w-full">
          <a href={CALL_LINK}>
            <Phone aria-hidden="true" />
            Call {CALL_NUMBER}
          </a>
        </Button>
      </div>
    </div>
  </aside>
)

export default QuoteTotal
