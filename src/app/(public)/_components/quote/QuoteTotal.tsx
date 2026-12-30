import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { CALL_LINK, CALL_NUMBER, quoteWhatsAppLink } from '@/lib/constants'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'
import { personsLabel } from '@/lib/leads'
import { Phone } from 'lucide-react'
import type { ReactNode } from 'react'

import type { QuoteView } from './QuoteContent'

/** Under the amount (spec M9-10 AC-9): the API's price a person, else the people; nothing without the adults. */
function perPersonLine({ adults, children, pricePerPerson }: QuoteView) {
  if (!adults) return null
  const people = personsLabel(adults, children ?? 0, ' + ')
  if (!pricePerPerson) return `for ${people}`
  return `${pricePerPerson.isExact ? '' : 'about '}${formatPKR(pricePerPerson.amount)} a person for ${people}`
}

/**
 * The Total card (spec M9-10 AC-2, M4-06 AC-4): the API's total only, never added up here, then WhatsApp with the quote
 * number and the call number. Beside the plan from 1024 px, sticky. The account's quote page puts
 * its Download PDF button first (spec M5-02 AC-6).
 */
const QuoteTotal = ({ quote, download }: { quote: QuoteView; download?: ReactNode }) => (
  <aside
    aria-labelledby="total-title"
    className="min-w-0 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
  >
    <div className="rounded-xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
      <h2 id="total-title" className="text-h3">
        Total
      </h2>
      <p className="mt-2 text-h2 tabular-nums">{formatPKR(quote.total)}</p>
      <p className="mt-1 empty:hidden">{perPersonLine(quote)}</p>
      <p className="mt-3 text-sm text-muted-foreground">
        Prices in Pakistani rupees. Valid until {formatCalendarDate(quote.validUntil)}.
      </p>
      <div className="mt-6 grid gap-3">
        {download}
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
