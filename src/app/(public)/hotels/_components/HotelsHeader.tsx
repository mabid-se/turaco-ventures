import ListingBand from '@/app/(public)/_components/listing/ListingBand'
import ListingCta from '@/app/(public)/_components/listing/ListingCta'
import { quoteLink } from '@/lib/constants'

/** "Rooms for a family or a group?" (spec M1-05 AC-1, mockup m1-06). */
export const HotelsCta = () => (
  <ListingCta
    title="Rooms for a family or a group?"
    text="Tell us the destination, dates and number of people. We check availability and send rooms and prices on WhatsApp."
    quoteLink={quoteLink({ need: 'hotel' })}
  />
)

/** The hotels band (spec M1-05 AC-1, mockup m1-06): a Shogran hotel photo under a navy gradient. */
const HotelsHeader = () => (
  <ListingBand
    crumb="Hotels"
    eyebrow="Where you stay"
    title="Hotels we book"
    intro="Partner hotels in the north that our team has stayed in. Book rooms on their own, or as part of a trip."
    photo="/images/web/trip-shogran.jpg"
  />
)

export default HotelsHeader
