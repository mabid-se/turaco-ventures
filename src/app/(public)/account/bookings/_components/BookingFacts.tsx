import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import type { MyBookingRequest } from '@/hooks/use-account-overview'
import { myQuoteLink } from '@/lib/account'
import { BOOKING_KIND_NAMES, type BookingKind, publicItemLink, requestDates } from '@/lib/booking-request'
import { formatDate } from '@/lib/format/formatDate'
import { Check, MessageCircle, Search } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

/** The link's words per kind (spec M5-05 AC-7). */
const ITEM_LINK_LABELS: Record<BookingKind, string> = {
  trip: 'See the trip page',
  hotel: 'See hotels',
  vehicle: 'See vehicles',
}

const LINK = 'font-semibold text-foreground underline underline-offset-4 hover:no-underline'
const CARD = 'rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6'

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div className="grid gap-1 sm:grid-cols-3 sm:gap-4">
    <dt className="text-sm text-muted-foreground">{term}</dt>
    <dd className="font-semibold sm:col-span-2">{children}</dd>
  </div>
)

/** The request's item and facts (spec M5-05 AC-7): dates, people, sent, quotation ("Not yet") and the note. */
export const RequestFacts = ({ request }: { request: MyBookingRequest }) => {
  return (
    <section aria-labelledby="request-item" className={CARD}>
      <div className="flex items-center gap-4">
        <span className="relative size-20 shrink-0 overflow-hidden rounded-xl">
          <RemotePhoto src={request.item.coverImageUrl} alt="" sizes="80px" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
            <span>{BOOKING_KIND_NAMES[request.kind]}</span> · <span className="tabular-nums">{request.number}</span>
          </p>
          <h2 id="request-item" className="text-h3">
            {request.item.name}
          </h2>
          <Link href={publicItemLink(request.kind, request.item.slug)} className={`text-sm ${LINK}`}>
            {ITEM_LINK_LABELS[request.kind]}
          </Link>
        </div>
      </div>
      <dl className="mt-6 grid gap-4 border-t pt-6">
        <Fact term="Dates">{requestDates(request)}</Fact>
        <Fact term="People">{request.people}</Fact>
        <Fact term="Sent">{formatDate(request.createdAt)}</Fact>
        <Fact term="Quotation">
          {request.quotation ? (
            <Link href={myQuoteLink(request.quotation)} className={`tabular-nums ${LINK}`}>
              {request.quotation.number}
            </Link>
          ) : (
            'Not yet'
          )}
        </Fact>
        {request.notes && <Fact term="Your note">{request.notes}</Fact>}
      </dl>
    </section>
  )
}

/** "What happens next" for a pending request (spec M5-05 AC-7). */
export const NextSteps = ({ sentAt }: { sentAt: string }) => {
  const steps = [
    { title: 'Request sent', line: formatDate(sentAt), Icon: Check },
    { title: 'We check availability', line: 'Hotels, vehicles and the guide for your dates', Icon: Search },
    {
      title: 'We confirm on WhatsApp or by phone',
      line: 'With your quotation and the advance payment',
      Icon: MessageCircle,
    },
  ]
  return (
    <section aria-labelledby="next-steps" className={CARD}>
      <h2 id="next-steps" className="text-h3">
        What happens next
      </h2>
      <ol className="mt-4 grid gap-4">
        {steps.map(({ Icon, ...step }) => (
          <li key={step.title} className="flex gap-3">
            <span
              aria-hidden="true"
              className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"
            >
              <Icon className="size-4" />
            </span>
            <span>
              <span className="block font-semibold">{step.title}</span>
              <span className="block text-sm text-muted-foreground">{step.line}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
