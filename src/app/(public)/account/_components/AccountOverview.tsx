'use client'

import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import ErrorState from '@/app/_components/shared/ErrorState'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { useAccountOverview } from '@/hooks/use-account-overview'
import { TRIPS_PAGE_LINK } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { Compass } from 'lucide-react'
import Link from 'next/link'

import AccountShortcuts from './AccountShortcuts'
import LatestQuoteCard from './LatestQuoteCard'
import NextTripCard from './NextTripCard'
import WaitingCard from './WaitingCard'

/** The account pages' failure line (mockups m5-01 to m5-07). */
export const ACCOUNT_ERROR_MESSAGE = 'We could not reach the server. Please try again in a minute.'
// DESIGN.md Motion, content swap: the loaded cards fade in over the skeleton.
const FADE_IN = 'transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none'

const OverviewSkeleton = () => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Loading your account"
    className="grid gap-6 lg:grid-cols-end-96 lg:gap-8"
  >
    <div className="grid content-start gap-6">
      <Skeleton className="h-72 rounded-2xl" />
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    </div>
    <Skeleton className="h-96 rounded-2xl" />
  </div>
)

/** A new customer with no trip, quote or pending request (spec M5-01 AC-9). */
const Welcome = () => (
  <section
    aria-labelledby="welcome-title"
    className={cn(
      'mx-auto max-w-2xl rounded-2xl border bg-card p-6 text-center text-card-foreground shadow-sm sm:p-10',
      FADE_IN,
    )}
  >
    <span className="mx-auto grid size-14 place-items-center rounded-full bg-secondary text-secondary-foreground">
      <Compass className="size-7" aria-hidden="true" />
    </span>
    <h2 id="welcome-title" className="mt-5 text-h2">
      Your first trip starts here
    </h2>
    <p className="mx-auto mt-3 max-w-md text-muted-foreground">
      When you ask for a quote or a booking, your quotes, trips and requests show up on this page.
    </p>
    <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
      <Button asChild size="lg">
        <Link href={TRIPS_PAGE_LINK}>Browse trips</Link>
      </Button>
      <Button asChild size="lg" variant="outline">
        <QuoteLink opening={{}}>Get a quote</QuoteLink>
      </Button>
    </div>
  </section>
)

/**
 * The customer's overview (spec M5-01 AC-5 to AC-10): the next trip, the latest quote and the requests waiting for
 * us, each left out when empty, beside the quick links; a welcome when there is nothing yet.
 */
const AccountOverview = () => {
  const result = useAccountOverview()
  if (result.status === 'loading') return <OverviewSkeleton />
  if (result.status === 'error') {
    return <ErrorState title="We could not load your account" message={ACCOUNT_ERROR_MESSAGE} onRetry={result.retry} />
  }

  const { nextTrip, latestQuote, pendingRequests } = result.overview
  if (!nextTrip && !latestQuote && pendingRequests.length === 0) return <Welcome />

  return (
    <div className={cn('grid grid-cols-1 gap-6 lg:grid-cols-end-96 lg:gap-8', FADE_IN)}>
      <div className="grid min-w-0 content-start gap-6">
        {nextTrip && <NextTripCard trip={nextTrip} />}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {latestQuote && <LatestQuoteCard quote={latestQuote} />}
          {pendingRequests.length > 0 && <WaitingCard requests={pendingRequests} />}
        </div>
      </div>
      <AccountShortcuts />
    </div>
  )
}

export default AccountOverview
