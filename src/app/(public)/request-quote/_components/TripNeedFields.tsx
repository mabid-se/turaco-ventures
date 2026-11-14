'use client'

import CityField from '@/app/_components/shared/form/CityField'
import DateField from '@/app/_components/shared/form/DateField'
import NativeSelectField from '@/app/_components/shared/form/NativeSelectField'
import TextField from '@/app/_components/shared/form/TextField'
import type { QuoteFormState } from '@/hooks/use-quote-form'
import { OTHER_CITY } from '@/lib/constants'
import {
  addOnHotelOptions,
  categoryOptions,
  departureOptions,
  destinationOptions,
  SOMEWHERE_ELSE,
  tripOptions,
  vehicleOptions,
} from '@/lib/quote-page'
import { hasDeparture } from '@/lib/quote-page-rules'
import { Controller, useWatch } from 'react-hook-form'

type Props = { quote: QuoteFormState }

const HALF = 'col-span-2 sm:col-span-1'

/** "Destination" with "Where would you like to go?" for "Somewhere else" (AC-3, Decision Q2); trips and hotels. */
export const DestinationFields = ({ quote }: Props) => {
  const { form, options } = quote
  const destination = useWatch({ control: form.control, name: 'destination' })
  const { errors } = form.formState
  return (
    <div className={`${HALF} grid gap-4`}>
      <NativeSelectField
        id="quote-destination"
        label="Destination"
        required
        error={errors.destination?.message}
        options={destinationOptions(options.destinations)}
        selectProps={form.register('destination', { onChange: (event) => quote.chooseDestination(event.target.value) })}
      />
      {destination === SOMEWHERE_ELSE && (
        <TextField
          label="Where would you like to go? (optional)"
          placeholder="For example Shimshal or Kumrat Valley"
          error={errors.destinationText?.message}
          {...form.register('destinationText')}
        />
      )}
    </div>
  )
}

/** "Departure date" of a trip with fixed dates (AC-4): loading, failed, or the open departures. */
const DepartureField = ({ quote }: Props) => {
  const { departures, form } = quote
  if (departures.status === 'none') return null
  if (departures.status === 'failed') {
    return (
      <p className="col-span-2 text-sm text-muted-foreground">
        We could not load the dates of this trip. Choose a start date, or ask on WhatsApp.
      </p>
    )
  }
  const choices = departureOptions(departures.departures)
  // "Choose a date" and "Other dates" only: the trip has no open departure, so the start date is enough.
  if (departures.status === 'ready' && choices.length === 2) return null
  const isLoading = departures.status === 'loading'
  return (
    <div className="col-span-2">
      <NativeSelectField
        label="Departure date"
        description="This trip leaves on fixed dates. Choose one, or ask for your own dates."
        error={form.formState.errors.departure?.message}
        options={isLoading ? [{ value: '', label: 'Loading dates…' }] : choices}
        selectProps={{ ...form.register('departure'), disabled: isLoading }}
      />
    </div>
  )
}

/** "Start date" with "Not decided yet", hidden while a departure is chosen (Decision Q3). */
const StartDateField = ({ quote }: Props) => {
  const { form, today } = quote
  const [departure, undecided] = useWatch({ control: form.control, name: ['departure', 'undecided'] })
  if (hasDeparture({ departure })) return null
  return (
    <div className={HALF}>
      <Controller
        control={form.control}
        name="tripStart"
        render={({ field, fieldState }) => (
          <DateField
            label="Start date"
            value={field.value}
            onChange={field.onChange}
            ref={field.ref}
            min={today}
            disabled={undecided}
            error={fieldState.error?.message}
          />
        )}
      />
      <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="size-4 accent-primary"
          {...form.register('undecided', {
            onChange: (event) => event.target.checked && form.setValue('tripStart', ''),
          })}
        />
        Not decided yet
      </label>
    </div>
  )
}

/** Step 1 for "A trip" (spec M1-06 AC-3, AC-4; mockup m1-08). */
const TripNeedFields = ({ quote }: Props) => {
  const { form, options, departureNote } = quote
  const { errors } = form.formState
  const startCity = useWatch({ control: form.control, name: 'startCity' })
  const otherCity =
    startCity === OTHER_CITY
      ? { error: errors.tripOtherCity?.message, inputProps: form.register('tripOtherCity') }
      : undefined
  const count = (name: 'tripDays' | 'adults' | 'childCount', label: string, required = false) => (
    <TextField
      id={`quote-${name}`}
      label={label}
      required={required}
      type="number"
      inputMode="numeric"
      error={errors[name]?.message}
      {...form.register(name)}
    />
  )

  return (
    <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5">
      <DestinationFields quote={quote} />
      <div className={HALF}>
        <NativeSelectField
          label="Trip (optional)"
          error={errors.trip?.message}
          options={tripOptions(options.trips)}
          selectProps={form.register('trip', { onChange: (event) => quote.chooseTrip(event.target.value) })}
        />
      </div>
      <DepartureField quote={quote} />
      {departureNote && <p className="col-span-2 text-sm text-muted-foreground">{departureNote}</p>}
      <StartDateField quote={quote} />
      <div className={HALF}>{count('tripDays', 'Number of days', true)}</div>
      <div>{count('adults', 'Adults')}</div>
      <div>{count('childCount', 'Children (under 12)')}</div>
      <div className={HALF}>
        <NativeSelectField
          label="Who is travelling (optional)"
          options={categoryOptions}
          error={errors.category?.message}
          selectProps={form.register('category')}
        />
      </div>
      <div className={HALF}>
        <CityField
          label="Starting from"
          error={errors.startCity?.message}
          selectProps={form.register('startCity')}
          otherCity={otherCity}
        />
      </div>
      <p className="col-span-2 border-t pt-5 text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
        Add a hotel or transport (optional)
      </p>
      <div className={HALF}>
        <NativeSelectField
          label="Hotel"
          options={addOnHotelOptions(options.hotels)}
          error={errors.addHotel?.message}
          selectProps={form.register('addHotel')}
        />
      </div>
      <div className={HALF}>
        <NativeSelectField
          label="Transport"
          options={vehicleOptions(options.vehicles, 'Let us choose')}
          error={errors.addVehicle?.message}
          selectProps={form.register('addVehicle')}
        />
      </div>
    </div>
  )
}

export default TripNeedFields
