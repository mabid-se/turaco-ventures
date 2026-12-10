'use client'

import RequestBookingButton from '@/app/(public)/_components/booking-request/RequestBookingButton'
import { vehicleBookingItem } from '@/lib/booking-request'
import ListingChips from '@/app/(public)/_components/listing/ListingChips'
import ListingSection, { LISTING_GRID } from '@/app/(public)/_components/listing/ListingSection'
import EmptyState from '@/app/_components/shared/EmptyState'
import VehicleCard, { type VehicleCardVehicle } from '@/app/_components/shared/VehicleCard'
import { Button } from '@/app/_components/ui/button'
import { useListingFilter } from '@/hooks/use-listing-filter'
import { useQuoteOpener } from '@/hooks/use-quote-opener'
import { VEHICLE_TYPE_ITEMS } from '@/lib/constants'
import { vehicleTypeChips } from '@/lib/listings'
import { countLabel } from '@/lib/utils'
import { SearchX } from 'lucide-react'
import { useSearchParams } from 'next/navigation'

const ALL_CHIP_ID = 'vehicle-type-all'

/** A `type` the API knows (`van`), or null for "All" (spec M1-05 AC-4: no mapping, unknown values are "All"). */
const parseType = (value: string | null | undefined) =>
  VEHICLE_TYPE_ITEMS.find((item) => item.value === value)?.value ?? null

export type VehicleFilterProps = {
  vehicles: VehicleCardVehicle[]
  /** The `type` from the URL. */
  initial?: string | null
}

/** The type chips, the matching vehicle cards and the page's quote dialog (spec M1-05 AC-4 to AC-6). */
const VehicleFilter = ({ vehicles, initial }: VehicleFilterProps) => {
  const { value, setValue } = useListingFilter('type', parseType(initial))
  const openQuote = useQuoteOpener()
  const visible = vehicles.filter((vehicle) => !value || vehicle.type === value)

  const clear = () => {
    setValue(null)
    document.getElementById(ALL_CHIP_ID)?.focus()
  }

  return (
    <>
      <ListingChips
        label="Filter vehicles"
        legend="Vehicle type"
        chips={vehicleTypeChips(vehicles)}
        value={value}
        onChange={setValue}
        allId={ALL_CHIP_ID}
      />
      <ListingSection title="Vehicles">
        <p role="status" className="sr-only">
          {countLabel(visible.length, 'vehicle')}
        </p>
        {visible.length === 0 && (
          <EmptyState
            icon={<SearchX className="size-6" />}
            title="No vehicles match this filter"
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
            {visible.map((vehicle) => (
              <li key={vehicle.id}>
                <VehicleCard
                  vehicle={vehicle}
                  onQuote={() => openQuote?.({ need: 'transport', vehicle: vehicle.id })}
                  bookingAction={<RequestBookingButton item={vehicleBookingItem(vehicle)} />}
                />
              </li>
            ))}
          </ul>
        )}
      </ListingSection>
    </>
  )
}

/** The filter with its first state read from the URL; the page wraps it in Suspense (useSearchParams). */
export const VehicleFilterFromUrl = (props: Omit<VehicleFilterProps, 'initial'>) => {
  const params = useSearchParams()
  return <VehicleFilter {...props} initial={params.get('type')} />
}

export default VehicleFilter
