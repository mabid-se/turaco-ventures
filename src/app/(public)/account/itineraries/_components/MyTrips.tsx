'use client'

import ErrorState from '@/app/_components/shared/ErrorState'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { MyItinerary } from '@/hooks/use-account-overview'
import { useReadableAddress } from '@/hooks/use-item-by-address'
import { useMyTrips } from '@/hooks/use-my-trips'
import { itineraryKey, MY_ITINERARIES_PAGE_LINK } from '@/lib/account'
import { TRIPS_PAGE_LINK } from '@/lib/constants'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { isSameAddress } from '@/lib/readable-address'
import { peopleLabel } from '@/lib/utils'
import { ArrowLeft, Route } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { toast } from 'sonner'

import AccountBand from '../../_components/AccountBand'
import { ACCOUNT_ERROR_MESSAGE } from '../../_components/AccountOverview'
import TripCards from './TripCards'
import TripPlan, { tripDates } from './TripPlan'

const LIST_INTRO = 'Day-by-day plans for your confirmed trips.'

const ListBand = () => <AccountBand title="My trips" intro={LIST_INTRO} />

const PlanBand = ({ trip }: { trip: MyItinerary }) => (
  <AccountBand
    back={
      <Button asChild variant="outline-inverse" size="lg" className="mb-4">
        <Link href={MY_ITINERARIES_PAGE_LINK}>
          <ArrowLeft aria-hidden="true" />
          All trips
        </Link>
      </Button>
    }
    title={trip.trip.title}
    intro={`${tripDates(trip)} · ${peopleLabel(trip.people)} · ${trip.quotationNumber}`}
  />
)

const NoTrips = () => (
  <section className="mx-auto max-w-lg rounded-2xl border bg-card p-6 text-center text-card-foreground shadow-sm sm:p-10">
    <span className="mx-auto grid size-14 place-items-center rounded-full bg-muted text-muted-foreground">
      <Route className="size-7" aria-hidden="true" />
    </span>
    <h2 className="mt-5 text-h3">No trips yet</h2>
    <p className="mt-2 text-muted-foreground">
      When you accept a quotation for a trip, its day-by-day plan shows up here.
    </p>
    <Button asChild size="lg" className="mt-6">
      <Link href={TRIPS_PAGE_LINK}>Browse trips</Link>
    </Button>
  </section>
)

const Body = ({ children }: { children: React.ReactNode }) => (
  <div className="mx-auto w-full max-w-page px-gutter pt-8 pb-20">{children}</div>
)

/** `?trip=` names the plan by its quotation's number, or by the long id of an older link (spec M9-02 AC-3). */
const isPlanOf = (trip: MyItinerary, key: string) =>
  [itineraryKey(trip), `${trip.quotationId}-${trip.trip.slug}`].some((name) => isSameAddress(name, key))

/**
 * `/account/itineraries` (spec M5-03, mockup `m5-03`): the booked trips as cards, or one trip's plan when `?trip=`
 * names it (Q1 A), in the same page. A key that is none of theirs shows the list with a toast (AC-8).
 */
const MyTrips = ({ planKey }: { planKey: string | null }) => {
  const router = useRouter()
  const trips = useMyTrips()
  const rows = trips.data?.data
  const plan = rows?.find((trip) => isPlanOf(trip, planKey ?? ''))
  useReadableAddress(planKey ?? '', plan && itineraryKey(plan))
  const unknownKey = Boolean(planKey && rows && !plan)

  useEffect(() => {
    if (!unknownKey) return
    toast('That trip is not in your account')
    router.replace(MY_ITINERARIES_PAGE_LINK)
  }, [unknownKey, router])

  if (plan) {
    return (
      <>
        <PlanBand trip={plan} />
        <Body>
          <TripPlan trip={plan} />
        </Body>
      </>
    )
  }

  return (
    <>
      <ListBand />
      <Body>
        <TripList trips={trips} />
      </Body>
    </>
  )
}

const TripList = ({ trips }: { trips: ReturnType<typeof useMyTrips> }) => {
  if (trips.isError) {
    return (
      <ErrorState
        title="We could not load your trips"
        message={ACCOUNT_ERROR_MESSAGE}
        onRetry={() => void trips.refetch()}
      />
    )
  }
  if (!trips.data) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading your trips"
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    )
  }
  if (trips.data.data.length === 0) return <NoTrips />
  return <TripCards trips={trips.data.data} today={pakistanToday()} />
}

export default MyTrips
