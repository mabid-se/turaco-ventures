import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import StatusBadge from '@/app/_components/shared/StatusBadge'
import type { MyBookingRequest } from '@/hooks/use-account-overview'
import { MY_BOOKINGS_PAGE_LINK, myBookingLink } from '@/lib/account'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { cn, peopleLabel } from '@/lib/utils'
import Link from 'next/link'

import { CARD, ROW_LINK } from './LatestQuoteCard'

/** "Waiting for us" (spec M5-01 AC-7): the customer's pending booking requests, each opening its page. */
const WaitingCard = ({ requests }: { requests: MyBookingRequest[] }) => (
  <section aria-labelledby="requests-title" className={CARD}>
    <div className="flex items-center justify-between gap-3">
      <h2 id="requests-title" className="font-sans text-lg font-semibold">
        Waiting for us
      </h2>
      <Link
        href={MY_BOOKINGS_PAGE_LINK}
        className="inline-flex min-h-11 items-center text-sm font-semibold underline-offset-4 hover:underline"
      >
        All bookings
      </Link>
    </div>
    <ul className="grid gap-2">
      {requests.map((request) => (
        <li key={request.id}>
          <Link href={myBookingLink(request.id)} className={cn(ROW_LINK, 'flex items-center gap-4 p-3')}>
            <span className="relative size-16 shrink-0 overflow-hidden rounded-lg">
              <RemotePhoto src={request.item.coverImageUrl} alt="" sizes="64px" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{request.item.name}</span>
              <span className="block text-sm text-muted-foreground">
                {formatCalendarDate(request.travelStartDate)} · {peopleLabel(request.people)}
              </span>
              <span className="mt-1 inline-flex">
                <StatusBadge tone="warning" label="Pending" status={request.status} />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
    <p className="mt-4 text-sm text-muted-foreground">
      We confirm requests on WhatsApp or by phone, usually within a day.
    </p>
  </section>
)

export default WaitingCard
