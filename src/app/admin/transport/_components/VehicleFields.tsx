'use client'

import { CircleAlert } from 'lucide-react'
import { Controller } from 'react-hook-form'

import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import LinesField from '@/app/_components/shared/form/LinesField'
import TextField from '@/app/_components/shared/form/TextField'
import { FieldError } from '@/app/_components/ui/field'
import SwitchCard, { SectionTitle } from '@/app/admin/_components/FormPage/SwitchCard'
import RichTextField from '@/app/admin/_components/RichTextField'
import type { VehicleForm } from '@/hooks/use-vehicle-form'
import { useVehicleVendors } from '@/hooks/use-vehicles'
import { VEHICLE_TYPE_LABELS } from '@/lib/vehicles'

const TYPE_OPTIONS = Object.entries(VEHICLE_TYPE_LABELS).map(([value, label]) => ({ value, label }))
const NO_VENDOR = { value: '', label: 'No vendor' }

/** The Vendor picker's options: "No vendor", then the Transport-type vendors with their codes (mockup `m3-05`). */
function useVendorOptions() {
  const vendors = useVehicleVendors()
  return [NO_VENDOR, ...(vendors.data ?? []).map(({ id, name, code }) => ({ value: id, label: `${name} · ${code}` }))]
}

/**
 * The Details fields of "Add vehicle" and "Edit details" (spec M3-05 AC-3, AC-4, mockup `m3-05`): name, seats, type,
 * description, features, vendor, and how the vehicle shows on the website.
 */
const VehicleFields = ({ form }: { form: VehicleForm }) => {
  const { register, control, formState } = form
  const { errors } = formState
  const vendors = useVendorOptions()

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <TextField
        label="Name"
        required
        autoComplete="off"
        description="The same name can be used for several vehicles."
        error={errors.name?.message}
        {...register('name')}
      />
      <TextField
        label="Passenger seats"
        required
        inputMode="numeric"
        autoComplete="off"
        description="Shown on the card as “Up to 6 passengers”."
        error={errors.capacity?.message}
        {...register('capacity')}
      />
      <div className="sm:col-span-2">
        <ChoiceField legend="Type" options={TYPE_OPTIONS} inputProps={register('type')} />
        <FieldError>
          {errors.type && (
            <>
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {errors.type.message}
            </>
          )}
        </FieldError>
      </div>
      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <RichTextField
              photoKind="vehicle"
              label="Description"
              required
              description="Shown on the vehicle card on the website."
              maxLength={1000}
              value={field.value}
              onChange={field.onChange}
              error={errors.description?.message}
            />
          )}
        />
      </div>
      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="features"
          render={({ field }) => (
            <LinesField
              legend="Features (optional)"
              hint="Shown on the vehicle card, in this order."
              addLabel="Add a feature"
              placeholder="For example Air conditioning"
              max={20}
              value={field.value}
              onChange={field.onChange}
              errors={field.value.map((_, index) => errors.features?.[index]?.message)}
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
            description="Only vendors with the Transport type. The team sees it; the website never does."
            options={vendors}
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
          id="vehicle-published"
          label="Published"
          hint="Shown on the transport page within a minute of saving."
          {...register('isPublished')}
        />
        <SwitchCard
          id="vehicle-price-public"
          label="Show price publicly"
          hint="Shows the lowest day rate, such as “From PKR 18,000 a day”. Off: “Ask for price”."
          {...register('isPricePublic')}
        />
      </div>
    </div>
  )
}

export default VehicleFields
