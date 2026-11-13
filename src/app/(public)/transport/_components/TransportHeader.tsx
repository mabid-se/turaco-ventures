import ListingBand from '@/app/(public)/_components/listing/ListingBand'
import ListingCta from '@/app/(public)/_components/listing/ListingCta'
import { quoteLink } from '@/lib/constants'

/** "Not sure which vehicle fits?" (spec M1-05 AC-3, mockup m1-07). */
export const TransportCta = () => (
  <ListingCta
    title="Not sure which vehicle fits?"
    text="Tell us how many people and how much luggage, and where you are going. We suggest the right vehicle and send the price."
    quoteLink={quoteLink({ need: 'transport' })}
  />
)

/** The transport band (spec M1-05 AC-3, mockup m1-07): a jeep on the Jalkhad road under a navy gradient. */
const TransportHeader = () => (
  <ListingBand
    crumb="Transport"
    eyebrow="On the road"
    title="Vehicles with drivers"
    intro="Cars, 4x4s, Hiace vans, Coasters and buses, each with a driver who knows the mountain roads. Prices are per day."
    photo="/images/web/dest-naran-jalkhad.jpg"
  />
)

export default TransportHeader
