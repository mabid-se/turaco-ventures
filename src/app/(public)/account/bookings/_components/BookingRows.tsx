import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import type { MyBookingRequest } from '@/hooks/use-account-overview'
import { BOOKING_STATUS_BADGES, myBookingLink } from '@/lib/account'
import { BOOKING_KIND_NAMES, requestDates } from '@/lib/booking-request'
import { formatDate } from '@/lib/format/formatDate'
import { peopleLabel } from '@/lib/utils'
import Link from 'next/link'

/** The customer's booking requests (spec M5-05 AC-6, mockup `m5-04`), each opening its page. */
const BookingRows = ({ requests }: { requests: MyBookingRequest[] }) => (
  <ul aria-label="Your booking requests" className="grid gap-3">
    {requests.map((request) => {
      const badge = BOOKING_STATUS_BADGES[request.status]
      return (
        <li key={request.id} className="transition duration-300 motion-reduce:transition-none starting:opacity-0">
          <Link
            href={myBookingLink(request)}
            className="flex items-center gap-4 rounded-2xl border bg-card p-3 text-card-foreground shadow-sm transition duration-150 hover:bg-accent active:scale-98 motion-reduce:transition-none sm:p-4"
          >
            <span className="relative size-20 shrink-0 overflow-hidden rounded-xl">
              <RemotePhoto src={request.item.coverImageUrl} alt="" sizes="80px" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
                  {BOOKING_KIND_NAMES[request.kind]}
                </span>
                <StatusBadge tone={badge.tone} label={badge.label} status={request.status} />
              </span>
              <span className="mt-1 block truncate font-semibold">{request.item.name}</span>
              <span className="block text-sm text-muted-foreground">
                {requestDates(request)} · {peopleLabel(request.people)}
              </span>
              <span className="block text-sm text-muted-foreground">
                <span className="tabular-nums">{request.number}</span> · Sent {formatDate(request.createdAt)}
                {request.quotation && <span className="tabular-nums"> · {request.quotation.number}</span>}
              </span>
            </span>
          </Link>
        </li>
      )
    })}
  </ul>
)

export default BookingRows
