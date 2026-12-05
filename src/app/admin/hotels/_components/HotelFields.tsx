'use client'

import { Controller, useWatch } from 'react-hook-form'

import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import LinesField from '@/app/_components/shared/form/LinesField'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import SwitchCard, { SectionTitle } from '@/app/admin/_components/FormPage/SwitchCard'
import type { HotelForm } from '@/hooks/use-hotel-form'
import { useHotelDestinations, useHotelVendors } from '@/hooks/use-hotels'
import { STAR_CHOICES } from '@/lib/hotel-form'
import { starsText } from '@/lib/hotels'

const STAR_OPTIONS = STAR_CHOICES.map((value) => ({ value, label: starsText(value === '' ? null : Number(value)) }))
const NO_VENDOR = { value: '', label: 'No vendor' }

/** The picker's options: the active destinations, drafts marked (mockup `m3-04`), and the Hotel-type vendors. */
function usePickerOptions() {
  const destinations = useHotelDestinations()
  const vendors = useHotelVendors()
  return {
    destinations: (destinations.data ?? []).map(({ id, name, isPublished }) => ({
      value: id,
      label: isPublished ? name : `${name} (draft)`,
    })),
    vendors: [
      NO_VENDOR,
      ...(vendors.data ?? []).map(({ id, name, code }) => ({ value: id, label: `${name} · ${code}` })),
    ],
  }
}

/**
 * The Details fields of "Add hotel" and "Edit details" (spec M3-04 AC-3, AC-4, mockup `m3-04`): name, destination,
 * address, star rating, amenities, vendor, and how the hotel shows on the website.
 */
const HotelFields = ({ form }: { form: HotelForm }) => {
  const { register, control, formState } = form
  const { errors } = formState
  const address = useWatch({ control, name: 'address' }) ?? ''
  const options = usePickerOptions()

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <TextField label="Name" required autoComplete="off" error={errors.name?.message} {...register('name')} />
      <Controller
        control={control}
        name="destinationId"
        render={({ field }) => (
          <ComboboxField
            label="Destination"
            required
            placeholder="Choose one"
            description="Draft destinations can be picked too."
            options={options.destinations}
            value={field.value}
            onChange={field.onChange}
            ref={field.ref}
            error={errors.destinationId?.message}
          />
        )}
      />
      <div className="sm:col-span-2">
        <TextareaField
          label="Address"
          required
          rows={2}
          description={`${address.length} / 300`}
          error={errors.address?.message}
          {...register('address')}
        />
      </div>
      <div className="sm:col-span-2">
        <ChoiceField legend="Star rating (optional)" options={STAR_OPTIONS} inputProps={register('starRating')} />
      </div>
      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="amenities"
          render={({ field }) => (
            <LinesField
              legend="Amenities (optional)"
              hint="Shown on the hotel card, in this order."
              addLabel="Add an amenity"
              placeholder="For example Free Wi-Fi"
              max={30}
              value={field.value}
              onChange={field.onChange}
              errors={field.value.map((_, index) => errors.amenities?.[index]?.message)}
            />
          )}
        />
      </div>
      <Controller
        control={control}
        name="vendorId"
        render={({ field }) => (
          <ComboboxField
            label="Vendor (optional)"
            description="Only vendors with the Hotel type. The team sees it; the website never does."
            options={options.vendors}
            value={field.value}
            onChange={field.onChange}
            ref={field.ref}
            error={errors.vendorId?.message}
          />
        )}
      />
      <SectionTitle>On the website</SectionTitle>
      <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
        <SwitchCard
          id="hotel-published"
          label="Published"
          hint="Shown on the hotels page and its destination within a minute of saving."
          {...register('isPublished')}
        />
        <SwitchCard
          id="hotel-price-public"
          label="Show price publicly"
          hint="Shows the lowest nightly price, such as “From PKR 9,500 a night”. Off: “Ask for price”."
          {...register('isPricePublic')}
        />
      </div>
    </div>
  )
}

export default HotelFields
