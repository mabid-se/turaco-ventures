'use client'

import { Controller } from 'react-hook-form'

import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import type { TripRunForm, useTripRunFill } from '@/hooks/use-trip-run-form'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'

type Fill = ReturnType<typeof useTripRunFill>
type PickerProps = { form: TripRunForm; fill: Fill }

/** The note under a picker once its source has filled the form (mockup `m6-01`). */
const FilledNote = ({ children }: { children: string }) => (
  <p className="rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">{children}</p>
)

/** "An accepted quotation" (spec M6-01 AC-4, Q1 A): the accepted quotations, by number, lead and total. */
export const QuotationPicker = ({ form, fill }: PickerProps) => {
  const options = fill.sources.quotations.map((quotation) => ({
    value: quotation.id,
    label: `${quotation.number} · ${quotation.lead.name} · ${formatPKR(quotation.total)}`,
  }))
  const number = fill.sources.quotation?.number
  return (
    <>
      <Controller
        control={form.control}
        name="quotationId"
        render={({ field }) => (
          <ComboboxField
            label="Accepted quotation"
            required
            options={options}
            placeholder="Pick an accepted quotation"
            value={field.value}
            onChange={field.onChange}
            ref={field.ref}
            error={form.formState.errors.quotationId?.message}
          />
        )}
      />
      {fill.filled && number && (
        <FilledNote>{`Filled from ${number}: title, dates, customer, people and the trip. Change anything before you save.`}</FilledNote>
      )}
    </>
  )
}

/** "A departure" (spec M6-01 AC-4, Q2 A): a published trip, then one of its scheduled dates with the seats taken. */
export const DeparturePicker = ({ form, fill }: PickerProps) => {
  const { trips, trip } = fill.sources
  const tripOptions = trips.map((item) => ({ value: item.id, label: item.title }))
  const dateOptions = (trip?.departures ?? [])
    .filter((departure) => departure.status === 'scheduled')
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map((departure) => ({
      value: departure.id,
      label: `${formatCalendarDate(departure.startDate)} · ${departure.seatsTaken} seats taken`,
    }))
  const { errors } = form.formState
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="tripId"
          render={({ field }) => (
            <ComboboxField
              label="Trip"
              required
              options={tripOptions}
              placeholder="Pick the trip"
              value={field.value}
              onChange={(tripId) => {
                field.onChange(tripId)
                form.setValue('departureId', '')
              }}
              ref={field.ref}
              error={errors.tripId?.message}
            />
          )}
        />
        <Controller
          control={form.control}
          name="departureId"
          render={({ field }) => (
            <ComboboxField
              label="Departure"
              required
              options={dateOptions}
              placeholder="Pick the date"
              disabled={!trip}
              value={field.value}
              onChange={field.onChange}
              ref={field.ref}
              error={errors.departureId?.message}
            />
          )}
        />
      </div>
      {fill.filled && (
        <FilledNote>
          Filled from the departure: title, dates, people (the seats taken) and the trip. Type the group name.
        </FilledNote>
      )}
    </>
  )
}
