import MoneyText from '@/app/_components/shared/MoneyText'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { getFeaturedTrips } from '@/lib/api/public'
import { tripDetailLink } from '@/lib/constants'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatDuration } from '@/lib/utils'
import Link from 'next/link'

/**
 * "Next group departure" in the hero (spec M1-01 AC-4): the featured trip with the earliest next departure. Without one,
 * or when the trips request failed, it renders nothing and the hero still shows.
 */
const NextDepartureCard = async () => {
  const trips = (await getFeaturedTrips()) ?? []
  const next = trips
    .filter((trip) => trip.nextDeparture)
    .sort((a, b) => (a.nextDeparture?.startDate ?? '').localeCompare(b.nextDeparture?.startDate ?? ''))[0]
  if (!next?.nextDeparture) return null

  return (
    <article
      aria-labelledby="next-departure-title"
      className="relative w-full max-w-lg rounded-xl border bg-card p-5 text-card-foreground shadow-lg lg:max-w-none"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Next group departure</p>
        {next.scheduleLabel && <Badge variant="secondary">{next.scheduleLabel}</Badge>}
      </div>
      <h2 id="next-departure-title" className="mt-3 text-h3">
        {next.title}
      </h2>
      <dl className="mt-4 grid grid-cols-2 gap-3 border-y py-4 text-sm">
        <div>
          <dt className="text-muted-foreground">Departs</dt>
          <dd className="font-semibold">{formatCalendarDate(next.nextDeparture.startDate)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Duration</dt>
          <dd className="font-semibold">{formatDuration(next.durationDays)}</dd>
        </div>
      </dl>
      <div className="mt-4 flex items-end justify-between gap-3">
        <p>
          <span className="block text-xs text-muted-foreground">Per person</span>
          <MoneyText amount={next.nextDeparture.price} className="font-heading text-3xl font-bold" />
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href={tripDetailLink(next.slug)}>View trip</Link>
        </Button>
      </div>
    </article>
  )
}

export default NextDepartureCard
