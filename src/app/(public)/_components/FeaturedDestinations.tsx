import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import LandingSection from '@/app/(public)/_components/LandingSection'
import RetryErrorState from '@/app/(public)/_components/RetryErrorState'
import DestinationTile, { type DestinationTileDestination } from '@/app/_components/shared/DestinationTile'
import EmptyState from '@/app/_components/shared/EmptyState'
import { Button } from '@/app/_components/ui/button'
import { getFeaturedDestinations } from '@/lib/api/public'
import { DESTINATIONS_PAGE_LINK } from '@/lib/constants'
import { ArrowRight, MapPinned } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

/** The frame of the featured destinations section, shared with its skeleton (heading and link in every state). */
export const FeaturedDestinationsFrame = ({ isBusy, children }: { isBusy?: boolean; children: ReactNode }) => (
  <LandingSection
    id="destinations"
    eyebrow="Where we go"
    title="Featured destinations"
    isBusy={isBusy}
    aside={
      <Button asChild variant="link">
        <Link href={DESTINATIONS_PAGE_LINK}>
          All destinations <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    }
  >
    <div className="mt-10">{children}</div>
  </LandingSection>
)

/** The bento grid: the first tile spans two columns and two rows. */
export const DESTINATION_GRID = 'grid auto-rows-44 grid-cols-2 gap-3 sm:auto-rows-56 sm:gap-4 lg:grid-cols-4'

const DestinationsContent = ({ destinations }: { destinations: DestinationTileDestination[] | null }) => {
  if (!destinations) {
    return <RetryErrorState title="We could not load destinations" message="Check your connection and try again." />
  }
  if (destinations.length === 0) {
    return (
      <EmptyState
        icon={<MapPinned className="size-6" />}
        title="Destinations are coming soon"
        description="We are adding new places every week. Tell us where you want to go and we will plan it."
        action={
          <Button asChild variant="outline">
            <QuoteLink opening={{}}>Request a quote</QuoteLink>
          </Button>
        }
      />
    )
  }
  return (
    <ul className={DESTINATION_GRID}>
      {destinations.map((destination, index) => (
        <li key={destination.id} className="first:col-span-2 first:row-span-2">
          <DestinationTile destination={destination} isLarge={index === 0} />
        </li>
      ))}
    </ul>
  )
}

/** Featured destinations from the API (spec M1-01 AC-8): the tiles, "coming soon" or the error alert. */
const FeaturedDestinations = async () => {
  const destinations = await getFeaturedDestinations()
  return (
    <FeaturedDestinationsFrame>
      <DestinationsContent destinations={destinations} />
    </FeaturedDestinationsFrame>
  )
}

export default FeaturedDestinations
