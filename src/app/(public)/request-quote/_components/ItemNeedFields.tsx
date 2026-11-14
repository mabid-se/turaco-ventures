'use client'

import QuoteItemFields from '@/app/(public)/_components/quote-dialog/QuoteItemFields'
import { DestinationFields } from '@/app/(public)/request-quote/_components/TripNeedFields'
import NativeSelectField from '@/app/_components/shared/form/NativeSelectField'
import { Button } from '@/app/_components/ui/button'
import type { QuoteFormState } from '@/hooks/use-quote-form'
import { ROOM_TYPE_ANY, WHATSAPP_LINK } from '@/lib/constants'
import { findHotel, hotelOptions, vehicleOptions } from '@/lib/quote-page'
import { useWatch } from 'react-hook-form'

type Props = { quote: QuoteFormState }

/** The vehicle list could not be loaded or is empty: the API needs a vehicle, so the visitor asks on WhatsApp. */
const NoVehicles = ({ failed }: { failed: boolean }) => (
  <div className="mt-6 flex flex-col items-start gap-3 rounded-md border border-dashed p-4 text-sm text-muted-foreground">
    <p>{failed ? 'We could not load the vehicles right now.' : 'No vehicles are listed yet.'}</p>
    <Button asChild variant="whatsapp">
      <a href={WHATSAPP_LINK}>Ask on WhatsApp</a>
    </Button>
  </div>
)

/** "A hotel" (Decision Q1): the destination, then "Let us choose a hotel" or one of its hotels, then the M1-05 fields. */
const HotelFields = ({ quote }: Props) => {
  const { form, options } = quote
  const [destination, hotelId] = useWatch({ control: form.control, name: ['destination', 'hotel'] })
  const choices = hotelOptions(options.hotels, destination)
  const hotel = findHotel(options, hotelId)
  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5">
        <DestinationFields quote={quote} />
        <div className="col-span-2 grid gap-2 sm:col-span-1">
          <NativeSelectField
            label="Hotel"
            options={choices}
            error={form.formState.errors.hotel?.message}
            selectProps={form.register('hotel', { onChange: () => form.setValue('roomTypeId', ROOM_TYPE_ANY) })}
          />
          {destination && choices.length === 1 && (
            <p className="text-sm text-muted-foreground">
              We have no listed hotels here yet. We will find one for you.
            </p>
          )}
        </div>
      </div>
      <div className="mt-5">
        <QuoteItemFields form={form} today={quote.today} kind="hotel" roomTypes={hotel?.roomTypes} hideLegend />
      </div>
    </>
  )
}

/** "Transport": the vehicle, then the M1-05 fields with the shared pickup city (Decision Q5). */
const TransportFields = ({ quote }: Props) => {
  const { form, options } = quote
  if (!options.vehicles?.length) return <NoVehicles failed={options.vehicles === null} />
  return (
    <>
      <div className="mt-6">
        <NativeSelectField
          label="Vehicle"
          required
          options={vehicleOptions(options.vehicles, 'Choose a vehicle')}
          error={form.formState.errors.vehicle?.message}
          selectProps={form.register('vehicle')}
        />
      </div>
      <div className="mt-5">
        <QuoteItemFields form={form} today={quote.today} kind="vehicle" hideLegend />
      </div>
    </>
  )
}

/** Step 1 for "A hotel" or "Transport" (spec M1-06 AC-5; mockup m1-08). */
const ItemNeedFields = ({ quote, need }: Props & { need: 'hotel' | 'transport' }) =>
  need === 'hotel' ? <HotelFields quote={quote} /> : <TransportFields quote={quote} />

export default ItemNeedFields
