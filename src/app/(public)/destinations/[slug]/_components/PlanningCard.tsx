import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import type { Destination } from '@/app/(public)/destinations/[slug]/_components/DestinationHero'
import MapCard from '@/app/(public)/destinations/[slug]/_components/MapCard'
import SeasonStrip from '@/app/(public)/destinations/[slug]/_components/SeasonStrip'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import MoneyText from '@/app/_components/shared/MoneyText'
import { Button } from '@/app/_components/ui/button'
import { REGION_NAMES, WHATSAPP_LINK } from '@/lib/constants'
import { countLabel, describeSeason } from '@/lib/utils'
import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'

type PlanningCardProps = {
  destination: Destination
  /** How many trips visit the destination, or null when the trips could not be loaded. */
  tripCount: number | null
  /** The lowest trip price (display only, Decision 4), or null. */
  tripsFrom: number | null
}

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div>
    <dt className="text-muted-foreground">{term}</dt>
    <dd className="font-semibold">{children}</dd>
  </div>
)

/**
 * "Plan your <name> trip" (spec M1-03 AC-7, mockup m1-03): the best time to go, the facts that have a value, the quote
 * and WhatsApp buttons, and the map card below. Sticky beside the content from lg.
 */
const PlanningCard = ({ destination, tripCount, tripsFrom }: PlanningCardProps) => {
  const season = describeSeason(destination.seasonMonths)
  const hotelCount = destination.hotels.length

  return (
    <aside
      aria-label="Plan your trip"
      className="grid content-start gap-5 lg:sticky lg:top-header-offset lg:self-start"
    >
      <div className="rounded-xl border bg-card p-5 text-card-foreground shadow-sm">
        <h2 className="text-h3">{`Plan your ${destination.name} trip`}</h2>
        {season && (
          <div className="mt-5">
            <p className="text-sm leading-tight font-semibold">Best time to go</p>
            <p className="sr-only">{season.sentence}</p>
            <SeasonStrip months={destination.seasonMonths} />
          </div>
        )}
        <dl className="mt-5 grid grid-cols-2 gap-3 border-y py-4 text-sm">
          <Fact term="Region">{REGION_NAMES[destination.region]}</Fact>
          {tripCount !== null && tripCount > 0 && <Fact term="Trips">{countLabel(tripCount, 'trip')}</Fact>}
          {tripsFrom !== null && (
            <Fact term="Trips from">
              <MoneyText amount={tripsFrom} />
            </Fact>
          )}
          {hotelCount > 0 && <Fact term="Hotels">{countLabel(hotelCount, 'partner')}</Fact>}
        </dl>
        <div className="mt-5 grid gap-2">
          <Button asChild size="lg" className="w-full">
            <QuoteLink opening={{ need: 'trip' }}>
              Request a quote <ArrowRight aria-hidden="true" />
            </QuoteLink>
          </Button>
          <Button asChild variant="whatsapp" size="lg" className="w-full">
            <a href={WHATSAPP_LINK}>
              <WhatsAppIcon />
              WhatsApp
            </a>
          </Button>
        </div>
        <p className="mt-3 text-center text-sm text-muted-foreground">We reply on WhatsApp or by phone.</p>
      </div>
      <MapCard name={destination.name} latitude={destination.latitude} longitude={destination.longitude} />
    </aside>
  )
}

export default PlanningCard
