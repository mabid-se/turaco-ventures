'use client'

import ListingChips from '@/app/(public)/_components/listing/ListingChips'
import ListingSection, { LISTING_GRID } from '@/app/(public)/_components/listing/ListingSection'
import QuoteDialog from '@/app/(public)/_components/quote-dialog/QuoteDialog'
import EmptyState from '@/app/_components/shared/EmptyState'
import HotelCard, { type HotelCardHotel } from '@/app/_components/shared/HotelCard'
import { Button } from '@/app/_components/ui/button'
import { useListingFilter } from '@/hooks/use-listing-filter'
import { useQuoteDialog } from '@/hooks/use-quote-dialog'
import { hotelDestinationChips } from '@/lib/listings'
import { countLabel } from '@/lib/utils'
import { SearchX } from 'lucide-react'
import { useSearchParams } from 'next/navigation'

const ALL_CHIP_ID = 'hotel-destination-all'

export type HotelFilterProps = {
  hotels: HotelCardHotel[]
  /** The destination slug from the URL; one without hotels shows the no-match state (spec M1-05 AC-5). */
  initial?: string | null
  siteKey?: string
  isProduction: boolean
}

/**
 * The destination chips, the matching hotel cards and the page's quote dialog (spec M1-05 AC-2, AC-5, AC-6), all on
 * the page: the list is small in M1 and loaded whole on the server.
 */
const HotelFilter = ({ hotels, initial = null, siteKey, isProduction }: HotelFilterProps) => {
  const { value, setValue } = useListingFilter('destination', initial)
  const quote = useQuoteDialog({ siteKey, isProduction })
  const visible = hotels.filter((hotel) => !value || hotel.destination.slug === value)

  const clear = () => {
    setValue(null)
    document.getElementById(ALL_CHIP_ID)?.focus()
  }

  return (
    <>
      <ListingChips
        label="Filter hotels"
        legend="Destination"
        chips={hotelDestinationChips(hotels)}
        value={value}
        onChange={setValue}
        allId={ALL_CHIP_ID}
      />
      <ListingSection title="Hotels">
        <p role="status" className="sr-only">
          {countLabel(visible.length, 'hotel')}
        </p>
        {visible.length === 0 && (
          <EmptyState
            icon={<SearchX className="size-6" />}
            title="No hotels match this filter"
            description="Clear the filter, or tell us what you need and we will find it."
            action={
              <Button type="button" variant="outline" onClick={clear}>
                Clear filter
              </Button>
            }
          />
        )}
        {visible.length > 0 && (
          <ul className={LISTING_GRID}>
            {visible.map((hotel) => (
              <li key={hotel.id}>
                <HotelCard hotel={hotel} onQuote={() => quote.open({ kind: 'hotel', hotel })} />
              </li>
            ))}
          </ul>
        )}
      </ListingSection>
      <QuoteDialog quote={quote} />
    </>
  )
}

/** The filter with its first state read from the URL; the page wraps it in Suspense (useSearchParams). */
export const HotelFilterFromUrl = (props: Omit<HotelFilterProps, 'initial'>) => {
  const params = useSearchParams()
  return <HotelFilter {...props} initial={params.get('destination')} />
}

export default HotelFilter
