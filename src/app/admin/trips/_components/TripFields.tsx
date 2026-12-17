'use client'

import { CircleAlert } from 'lucide-react'
import { Controller } from 'react-hook-form'

import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import LinesField from '@/app/_components/shared/form/LinesField'
import TextField from '@/app/_components/shared/form/TextField'
import { FieldError } from '@/app/_components/ui/field'
import { SectionTitle } from '@/app/admin/_components/FormPage/SwitchCard'
import RichTextField from '@/app/admin/_components/RichTextField'
import { useTripDestinations } from '@/hooks/use-admin-trips'
import type { TripForm } from '@/hooks/use-trip-form'
import { TRIP_CATEGORY_LABELS, TRIP_TYPE_LABELS, TRIP_TYPE_LINES, type TripType } from '@/lib/trips-admin'

import TicksField from './TicksField'
import TripCardFields from './TripCardFields'

const CATEGORY_OPTIONS = Object.entries(TRIP_CATEGORY_LABELS).map(([value, label]) => ({ value, label }))
const TYPE_OPTIONS = (Object.keys(TRIP_TYPE_LABELS) as TripType[]).map((type) => ({
  value: type,
  label: TRIP_TYPE_LABELS[type],
  line: TRIP_TYPE_LINES[type],
}))

/** The active destinations to pick, a draft one marked "(draft)" (mockup `m3-06`). */
function useDestinationOptions() {
  const destinations = useTripDestinations()
  return (destinations.data ?? []).map(({ id, name, isPublished }) => ({
    value: id,
    label: isPublished ? name : `${name} (draft)`,
  }))
}

/**
 * The Details fields of "Add trip" and "Edit details" (spec M3-06 AC-4, mockup `m3-06`): About, what the trip card
 * adds, and how the trip shows on the website.
 */
const TripFields = ({ form }: { form: TripForm }) => {
  const { register, control, formState } = form
  const { errors } = formState
  const destinations = useDestinationOptions()

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <SectionTitle>About</SectionTitle>
      <div className="sm:col-span-2">
        <TextField
          label="Title"
          required
          autoComplete="off"
          placeholder="For example Hunza and Attabad Lake"
          error={errors.title?.message}
          {...register('title')}
        />
      </div>
      <div className="sm:col-span-2">
        <TextField
          label="Web address (optional)"
          placeholder="made-from-the-title"
          autoComplete="off"
          description="Made from the title when left empty. Renaming keeps it; changing it breaks links people already shared."
          error={errors.slug?.message}
          {...register('slug')}
        />
      </div>
      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="categories"
          render={({ field }) => (
            <TicksField
              legend="Categories"
              hint="1 to 6. Custom trips are for quote requests only."
              options={CATEGORY_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              error={errors.categories?.message}
            />
          )}
        />
      </div>
      <div className="sm:col-span-2">
        <ChoiceField legend="Trip type" variant="list" options={TYPE_OPTIONS} inputProps={register('type')} />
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
          name="destinationIds"
          render={({ field }) => (
            <TicksField
              legend="Destinations"
              hint="1 to 10. Draft destinations can be picked too."
              options={destinations}
              value={field.value}
              onChange={field.onChange}
              error={errors.destinationIds?.message}
            />
          )}
        />
      </div>
      <TextField
        label="Duration in days"
        required
        type="number"
        inputMode="numeric"
        min={1}
        max={30}
        placeholder="3"
        autoComplete="off"
        description="The itinerary must have this many days."
        error={errors.durationDays?.message}
        {...register('durationDays')}
      />
      <TextField
        label="Base price per person"
        required
        inputMode="numeric"
        placeholder="16,500"
        autoComplete="off"
        description="In PKR. A departure can set its own price."
        error={errors.basePrice?.message}
        {...register('basePrice')}
      />
      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="departureCities"
          render={({ field }) => (
            <LinesField
              legend="Departure cities"
              hint="1 to 5, in order. The first is the main one, shown on the card."
              addLabel="Add a city"
              placeholder="For example Islamabad"
              max={5}
              value={field.value}
              onChange={field.onChange}
              errors={field.value.map((_, index) => errors.departureCities?.[index]?.message)}
            />
          )}
        />
        <FieldError>
          {errors.departureCities?.message && (
            <>
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {errors.departureCities.message}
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
              photoKind="trip"
              label="Description"
              required
              description="Shown on the trip page. Pasting from Word or Google Docs keeps headings, lists and tables."
              maxLength={10000}
              value={field.value}
              onChange={field.onChange}
              error={errors.description?.message}
            />
          )}
        />
      </div>
      <TripCardFields form={form} />
    </div>
  )
}

export default TripFields
