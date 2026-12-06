'use client'

import TextField from '@/app/_components/shared/form/TextField'
import { ROOM_TYPE_ANY } from '@/lib/constants'
import { findHotel, hotelOptions, vehicleOptions } from '@/lib/quote-page'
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

/** "A hotel": the destination, its hotels or "Let us choose a hotel", the room type, rooms and dates. */
export const HotelFields = ({ fields }: FieldsProps) => {
  const { form, options, today } = fields
  const [destination, hotelId] = useWatch({ control: form.control, name: ['destination', 'hotel'] })
  const roomTypes = findHotel(options, hotelId)?.roomTypes ?? []
  const roomTypeOptions = [
    { value: ROOM_TYPE_ANY, label: 'Let us choose' },
    ...roomTypes.map((room) => ({ value: room.id, label: `${room.name} (${room.capacity} people)` })),
  ]
  return (
    <div className={GRID}>
      <PlaceFields fields={fields} />
      <div className={`${HALF} grid gap-2`}>
        <FormCombo
          form={form}
          name="hotel"
          label="Hotel"
          options={hotelOptions(options.hotels, destination)}
          onPick={() => form.setValue('roomTypeId', ROOM_TYPE_ANY)}
        />
        <NotListed choose="Let us choose" />
      </div>
      {roomTypes.length > 0 && (
        <div className={HALF}>
          <FormCombo form={form} name="roomTypeId" label="Room type" options={roomTypeOptions} />
        </div>
      )}
      <div className={HALF}>
        <CountField form={form} name="rooms" label="Rooms" />
      </div>
      <div className={HALF}>
        <FormDate form={form} name="startDate" label="Check-in" min={today} />
      </div>
      <div className={HALF}>
        <FormDate form={form} name="endDate" label="Check-out" min={today} />
      </div>
      <PeopleFields fields={fields} />
    </div>
  )
}

/** "Transport": the vehicle or "Let us choose", how many, the pickup city, the start date and days. */
export const TransportFields = ({ fields }: FieldsProps) => {
  const { form, options, today } = fields
  return (
    <div className={GRID}>
      <div className={`${HALF} grid gap-2`}>
        <FormCombo
          form={form}
          name="vehicle"
          label="Vehicle"
          options={vehicleOptions(options.vehicles, 'Let us choose')}
        />
        <NotListed choose="Let us choose" />
      </div>
      <div className={HALF}>
        <CountField form={form} name="vehicles" label="Vehicles" />
      </div>
      <div className={HALF}>
        <StartCityField form={form} label="Pickup city" />
      </div>
      <div className={HALF}>
        <FormDate form={form} name="startDate" label="Start date" min={today} />
      </div>
      <div className={HALF}>
        <CountField form={form} name="days" label="Days" />
      </div>
      <PeopleFields fields={fields} />
    </div>
  )
}

/** "Something else" (requestType general): where to, when and for how long, if the customer knows. */
export const GeneralFields = ({ fields }: FieldsProps) => {
  const { form, today } = fields
  return (
    <div className={GRID}>
      <div className="col-span-2">
        <TextField
          label="Where to (optional)"
          placeholder="For example Shimshal or Kumrat Valley"
          error={form.formState.errors.destinationText?.message}
          {...form.register('destinationText')}
        />
      </div>
      <div className={HALF}>
        <FormDate form={form} name="startDate" label="Start date" min={today} />
      </div>
      <div className={HALF}>
        <CountField form={form} name="days" label="Number of days" />
      </div>
      <PeopleFields fields={fields} />
    </div>
  )
}
