'use client'

import {
  addOnHotelOptions,
  categoryOptions,
  departureOptions,
  PRIVATE_DATES,
  tripOptions,
  vehicleOptions,
} from '@/lib/quote-page'
import { useWatch } from 'react-hook-form'

import {
  CountField,
  type FieldsProps,
  FormCombo,
  FormDate,
  GRID,
  HALF,
  NotListed,
  PeopleFields,
  PlaceFields,
  StartCityField,
} from './FormParts'

/** "Departure date" of a trip with open fixed dates; nothing while they load, fail or there are none. */
const DepartureField = ({ fields }: FieldsProps) => {
  const { departures, form } = fields
  if (departures.status !== 'ready') return null
  const choices = departureOptions(departures.departures)
  if (choices.length === 2) return null
  return (
    <div className="col-span-2">
      <FormCombo
        form={form}
        name="departure"
        label="Departure date"
        description="This trip leaves on fixed dates. Choose one, or ask for your own dates."
        options={choices}
      />
    </div>
  )
}

/** "A trip" (spec M4-02 UI states, the website's m1-08 trip fields): a chosen departure is the start date. */
const TripFields = ({ fields }: FieldsProps) => {
  const { form, options, today } = fields
  const departure = useWatch({ control: form.control, name: 'departure' })
  const hasDeparture = departure !== '' && departure !== PRIVATE_DATES
  return (
    <div className={GRID}>
      <PlaceFields fields={fields} />
      <div className={`${HALF} grid gap-2`}>
        <FormCombo
          form={form}
          name="trip"
          label="Trip"
          options={tripOptions(options.trips)}
          onPick={fields.chooseTrip}
        />
        <NotListed choose="No specific trip" />
      </div>
      <DepartureField fields={fields} />
      {!hasDeparture && (
        <div className={HALF}>
          <FormDate form={form} name="startDate" label="Start date" min={today} />
        </div>
      )}
      <div className={HALF}>
        <CountField form={form} name="days" label="Number of days" />
      </div>
      <PeopleFields fields={fields} />
      <div className={HALF}>
        <FormCombo form={form} name="category" label="Who is travelling" options={categoryOptions} />
      </div>
      <div className={HALF}>
        <StartCityField form={form} label="Starting from" />
      </div>
      <p className="col-span-2 border-t pt-5 text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
        Add a hotel or transport (optional)
      </p>
      <div className={HALF}>
        <FormCombo form={form} name="addHotel" label="Hotel" options={addOnHotelOptions(options.hotels)} />
      </div>
      <div className={HALF}>
        <FormCombo
          form={form}
          name="addVehicle"
          label="Transport"
          options={vehicleOptions(options.vehicles, 'Let us choose')}
        />
      </div>
      <div className="col-span-2">
        <NotListed choose="Let us choose" />
      </div>
    </div>
  )
}

export default TripFields
