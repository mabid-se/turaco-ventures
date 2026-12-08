import type { components } from '@/lib/api/generated/schema'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { CircleCheck, Clock } from 'lucide-react'

type PublicQuote = components['schemas']['PublicQuoteDto']

type Note = { title: string; line: string }

/** The line above "Your trip" for every status but sent (spec M4-06 UI states). */
const noteFor = (quote: PublicQuote): Note | null => {
  switch (quote.status) {
    case 'draft':
      return { title: 'This is a draft', line: 'Prices may still change. We will send you the final quotation.' }
    case 'accepted':
      return {
        // M4-06 Q1 B: the day comes from the API (M4-14); an older quote has none.
        title: quote.decidedOn
          ? `You accepted this quotation on ${formatCalendarDate(quote.decidedOn)}`
          : 'You accepted this quotation',
        line: 'We will contact you about the booking and the advance payment.',
      }
    case 'rejected':
      return { title: 'This quotation was declined', line: 'Message us on WhatsApp if you would like a new one.' }
    case 'expired':
      return {
        title: `This quotation expired on ${formatCalendarDate(quote.validUntil)}`,
        line: 'Prices may have changed since then. Message us on WhatsApp and we will send a new one.',
      }
    default:
      return null
  }
}

/** The status note of a shared quotation; the colour follows `data-status`. */
const QuoteStatusNote = ({ quote }: { quote: PublicQuote }) => {
  const note = noteFor(quote)
  if (note === null) return null
  const Icon = quote.status === 'expired' ? Clock : CircleCheck

  return (
    <div
      role="status"
      data-status={quote.status}
      className="flex items-start gap-3 rounded-xl border p-4 data-[status=accepted]:border-success data-[status=accepted]:bg-success/10 data-[status=expired]:border-warning data-[status=expired]:bg-warning/15"
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{note.title}</p>
        <p className="mt-1 text-sm">{note.line}</p>
      </div>
    </div>
  )
}

export default QuoteStatusNote
