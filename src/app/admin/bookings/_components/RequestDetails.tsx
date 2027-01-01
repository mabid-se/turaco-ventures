import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import type { AdminBookingRequest } from '@/hooks/use-admin-booking-requests'
import { BOOKING_KIND_NAMES, publicItemLink, requestDates } from '@/lib/booking-request'
import { formatDate } from '@/lib/format/formatDate'
import { displayPhone, whatsappLinkOf } from '@/lib/leads'
import { ExternalLink, Phone } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

const EYEBROW = 'text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase'

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div className="flex gap-3 py-2.5">
    <dt className="w-24 shrink-0 text-muted-foreground">{term}</dt>
    <dd className="min-w-0 font-medium">{children}</dd>
  </div>
)

/** Who cancelled (spec M5-06 UI states): a reason means staff did, and the customer sees it. */
export const CancelledBanner = ({ request }: { request: AdminBookingRequest }) => {
  if (request.status !== 'cancelled') return null
  const on = formatDate(request.cancelledAt ?? request.updatedAt)
  if (!request.cancelReason) {
    return (
      <p role="status" className="rounded-xl bg-muted p-3 text-sm">
        The customer cancelled this request on {on}.
      </p>
    )
  }
  return (
    <div role="status" className="rounded-xl bg-muted p-3 text-sm">
      <p className="font-semibold">
        Cancelled by {request.updatedBy?.name ?? 'Turaco'} on {on}
      </p>
      <p className="text-muted-foreground">The customer sees this reason: &quot;{request.cancelReason}&quot;</p>
    </div>
  )
}

type RequestDetailsProps = { request: AdminBookingRequest; showQuotation: boolean }

/**
 * The request in the sheet (spec M5-06 AC-4): the kind and item with its public page, the customer with WhatsApp and
 * Call, the dates, people, note, the quotation for readers, and the last change.
 */
const RequestDetails = ({ request, showQuotation }: RequestDetailsProps) => {
  const { customer } = request
  return (
    <>
      <section aria-label="Item" className="grid gap-1">
        <p className={EYEBROW}>
          <span>{BOOKING_KIND_NAMES[request.kind]}</span> · <span className="tabular-nums">{request.number}</span>
        </p>
        <p className="text-lg font-semibold">{request.item.name}</p>
        <Link
          href={publicItemLink(request.kind, request.item.slug)}
          className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-foreground underline underline-offset-4 hover:no-underline"
        >
          Open the public page
          <ExternalLink aria-hidden="true" className="size-3.5" />
        </Link>
      </section>
      <section aria-label="Customer" className="grid gap-3 rounded-xl border p-4">
        <p className={EYEBROW}>Customer</p>
        <div>
          <p className="font-semibold">{customer.name}</p>
          <p className="text-sm break-all text-muted-foreground">{customer.email}</p>
          {customer.phone && (
            <p className="text-sm text-muted-foreground tabular-nums">{displayPhone(customer.phone)}</p>
          )}
        </div>
        {customer.phone && (
          <div className="flex gap-2">
            <Button asChild variant="whatsapp" size="sm" className="flex-1">
              <a href={whatsappLinkOf(customer.phone)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon aria-hidden="true" className="size-4" />
                WhatsApp
              </a>
            </Button>
            <Button asChild variant="outline" size="sm" className="flex-1">
              <a href={`tel:${customer.phone}`}>
                <Phone aria-hidden="true" />
                Call
              </a>
            </Button>
          </div>
        )}
      </section>
      <dl className="divide-y text-sm">
        <Fact term="Dates">{requestDates(request)}</Fact>
        <Fact term="People">{request.people}</Fact>
        {request.notes && <Fact term="Note">{request.notes}</Fact>}
        {showQuotation && <Fact term="Quotation">{request.quotation?.number ?? 'Not linked'}</Fact>}
      </dl>
      <p className="text-sm text-muted-foreground">
        {request.updatedBy
          ? `Last change by ${request.updatedBy.name}, ${formatDate(request.updatedAt)}`
          : 'No changes yet.'}
      </p>
    </>
  )
}

export default RequestDetails
