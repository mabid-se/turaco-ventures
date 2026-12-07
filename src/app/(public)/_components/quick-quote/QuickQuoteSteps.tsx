'use client'

import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import DateField from '@/app/_components/shared/form/DateField'
import TextField from '@/app/_components/shared/form/TextField'
import FormAlert from '@/app/_components/shared/FormAlert'
import type { QuickQuoteState } from '@/hooks/use-quick-quote'
import { QUOTE_NEED_ITEMS } from '@/lib/constants'
import * as quick from '@/lib/quick-quote'
import type { QuoteNeed } from '@/lib/quote-page'
import { BedDouble, Bus, Route } from 'lucide-react'
import { Controller, useWatch } from 'react-hook-form'

type StepProps = { quote: QuickQuoteState }
type Choice = 'trip' | 'hotel' | 'vehicle' | 'departure'

const NEED_ICONS = {
  trip: <Route className="size-5" aria-hidden="true" />,
  hotel: <BedDouble className="size-5" aria-hidden="true" />,
  transport: <Bus className="size-5" aria-hidden="true" />,
}
const NEED_OPTIONS = QUOTE_NEED_ITEMS.map((item) => ({ ...item, label: item.name, icon: NEED_ICONS[item.value] }))

/** "Which trip", "Which hotel" or "Which vehicle" (AC-2), by the request. */
const ITEM_LISTS: Record<QuoteNeed, { name: Choice; label: string; placeholder: string; description?: string }> = {
  trip: {
    name: 'trip',
    label: 'Which trip',
    placeholder: 'Choose a trip',
    description: 'Not sure? Choose "My own trip, or not sure yet".',
  },
  hotel: { name: 'hotel', label: 'Which hotel', placeholder: 'Choose a hotel' },
  transport: { name: 'vehicle', label: 'Which vehicle', placeholder: 'Choose a vehicle' },
}

const GRID = 'grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2'

/** "Please check the marked fields." while a field of this step has an error (AC-5). */
export const StepAlert = ({ quote }: StepProps) => {
  const { errors } = quote.form.formState
  if (!quick.STEP_FIELDS[quote.step].some((field) => errors[field])) return null
  return <FormAlert className="mb-5">Please check the marked fields.</FormAlert>
}

type ListProps = StepProps & {
  name: Choice
  label: string
  options: ReturnType<typeof quick.tripChoices>
  placeholder: string
  description?: string
  disabled?: boolean
  onPick?: () => void
}

/** A searchable list wired through Controller, so an error focuses it. */
const ListField = ({ quote, name, onPick, ...field }: ListProps) => (
  <Controller
    control={quote.form.control}
    name={name}
    render={({ field: control, fieldState }) => (
      <ComboboxField
        {...field}
        // A fixed id for the Maestro flows (.maestro/08_request_quote).
        id={`quote-${name}`}
        required
        value={control.value}
        onChange={(value) => {
          control.onChange(value)
          onPick?.()
        }}
        ref={control.ref}
        error={fieldState.error?.message}
      />
    )}
  />
)

const CHOICES = {
  trip: (quote: QuickQuoteState) => quick.tripChoices(quote.options.trips),
  hotel: (quote: QuickQuoteState) => quick.hotelChoices(quote.options.hotels),
  vehicle: (quote: QuickQuoteState) => quick.vehicleChoices(quote.options.vehicles),
}

/** Step 1, "What you need" (AC-2): the request, then which one. A new trip clears its dates. */
export const NeedStep = ({ quote }: StepProps) => {
  const { form, options } = quote
  const need = useWatch({ control: form.control, name: 'need' })
  const list = ITEM_LISTS[need]
  const isPartial = !options.trips || !options.hotels || !options.vehicles
  return (
    <>
      <StepAlert quote={quote} />
      <div className="grid gap-5">
        <ChoiceField
          legend="What is it for?"
          variant="card"
          required
          options={NEED_OPTIONS}
          inputProps={form.register('need')}
        />
        <ListField
          key={list.name}
          quote={quote}
          {...list}
          options={CHOICES[list.name as keyof typeof CHOICES](quote)}
          onPick={() => {
            if (list.name !== 'trip') return
            form.setValue('departure', '')
            form.setValue('date', '')
          }}
        />
        {isPartial && (
          <p className="text-sm text-muted-foreground">
            We could not load every option. Tell us in the notes, or ask on WhatsApp.
          </p>
        )}
      </div>
    </>
  )
}

/** "Departure" for a trip with dates (AC-3): busy while they load, a note when they fail. */
const DepartureField = ({ quote }: StepProps) => {
  const { departures, hasDepartures } = quote
  if (departures.status === 'failed') {
    return (
      <p className="text-sm text-muted-foreground sm:col-span-2">
        We could not load the dates of this trip. Choose a date, or ask on WhatsApp.
      </p>
    )
  }
  if (departures.status !== 'loading' && !hasDepartures) return null
  const isLoading = departures.status === 'loading'
  return (
    <div className="sm:col-span-2">
      <ListField
        quote={quote}
        name="departure"
        label="Departure"
        placeholder={(isLoading && 'Loading dates…') || 'Choose a date'}
        description='This trip leaves on these dates, or choose "My own dates".'
        options={quick.departureChoices(departures.departures)}
        disabled={isLoading}
      />
    </div>
  )
}

/** "Around when?": optional for a trip (Q3), required for a hotel or transport, from today. */
const DateInput = ({ quote }: StepProps) => {
  const { form, today, departures } = quote
  const [need, departure] = useWatch({ control: form.control, name: ['need', 'departure'] })
  const isTrip = need === 'trip'
  const shows = quick.showsDate({ need, departure, hasDepartures: quote.hasDepartures })
  if (!shows || (isTrip && departures.status === 'loading')) return null
  return (
    <div className="sm:col-span-2">
      <Controller
        control={form.control}
        name="date"
        render={({ field, fieldState }) => (
          <DateField
            label={(isTrip && 'Around when? (optional)') || 'Around when?'}
            required={!isTrip}
            description="A rough date is fine."
            value={field.value}
            onChange={field.onChange}
            ref={field.ref}
            min={today}
            error={fieldState.error?.message}
          />
        )}
      />
    </div>
  )
}

/** Step 2, "When and who" (AC-3): the dates for the request, then adults and children. */
export const WhenStep = ({ quote }: StepProps) => {
  const { form } = quote
  const { errors } = form.formState
  const need = useWatch({ control: form.control, name: 'need' })
  const count = { type: 'number', inputMode: 'numeric' } as const
  return (
    <>
      <StepAlert quote={quote} />
      <div className={GRID}>
        {need === 'trip' && <DepartureField quote={quote} />}
        <DateInput quote={quote} />
        {need !== 'trip' && (
          <TextField
            label={(need === 'hotel' && 'Nights') || 'Days'}
            required
            min={1}
            error={errors.days?.message}
            {...count}
            {...form.register('days')}
          />
        )}
        <TextField
          label="Adults"
          required
          min={1}
          error={errors.adults?.message}
          {...count}
          {...form.register('adults')}
        />
        <TextField
          label="Children (optional)"
          description="Under 10."
          min={0}
          error={errors.childCount?.message}
          {...count}
          {...form.register('childCount')}
        />
      </div>
    </>
  )
}
