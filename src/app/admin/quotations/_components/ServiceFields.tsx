'use client'

import TextField from '@/app/_components/shared/form/TextField'
import type { QuotationBuilderState } from '@/hooks/use-quotation-builder'
import { usePickedHotel, usePickedTrip } from '@/hooks/use-quotation-pickers'
import { hotelIdOf } from '@/hooks/use-service-summary'
import { formatCalendarDate } from '@/lib/format/formatCalendarDate'
import type { ServiceField } from '@/lib/quotation-builder'
import { useEffect } from 'react'

import { BuilderCombo, CountField, MoneyField, servicePath } from './BuilderFields'
import PriceField from './PriceField'

/** `all` from 1024 px; below it a trip comes in two steps: who travels, then the price (UI states). */
export type ServicePart = 'all' | 'who' | 'price'

type FieldsProps = { builder: QuotationBuilderState; index: number; part?: ServicePart }

const GRID = 'grid gap-4 sm:grid-cols-2'
const PRIVATE_TRIP = { value: '', label: 'Private trip on the travel start date' }

const TripFields = ({ builder, index, part = 'all' }: FieldsProps) => {
  const service = builder.values.services[index]!
  const path = (field: ServiceField) => servicePath(index, field)
  const trip = usePickedTrip(service.tripId)
  // Scheduled departures from today; a lead's past or cancelled one is left empty (Assumptions).
  const departures = (trip?.departures ?? []).filter((d) => d.status === 'scheduled' && d.startDate >= builder.today)
  const kept = !service.departureId || !trip || departures.some((d) => d.id === service.departureId)
  const { setValue } = builder.form
  useEffect(() => {
    if (!kept) setValue(path('departureId'), '')
  })
  const [adults, children] = builder.totals.linesByService[index] ?? []
  const rateName = service.departureId ? 'Departure price' : 'Trip price'
  return (
    <div className="flex flex-col gap-4">
      {part !== 'price' && (
        <>
          <BuilderCombo
            builder={builder}
            name={path('tripId')}
            label="Trip"
            placeholder="Select a trip"
            options={builder.pickers.trips.map((row) => ({ value: row.id, label: row.title }))}
            onPick={() => setValue(path('departureId'), '')}
          />
          <BuilderCombo
            builder={builder}
            name={path('departureId')}
            label="Departure"
            options={[
              PRIVATE_TRIP,
              ...departures.map((d) => ({ value: d.id, label: formatCalendarDate(d.startDate) })),
            ]}
          />
          <div className={GRID}>
            <CountField builder={builder} name={path('adults')} label="Adults" />
            <CountField builder={builder} name={path('children')} label="Children" />
          </div>
        </>
      )}
      {part !== 'who' && (
        <div className={GRID}>
          <PriceField
            builder={builder}
            index={index}
            field="unitPrice"
            label="Price a person"
            line={adults}
            rateName={rateName}
            emptyHint="Leave empty to use the trip's price."
          />
          <PriceField
            builder={builder}
            index={index}
            field="childUnitPrice"
            label="Child price (optional)"
            line={children}
            rateName="Child price"
            emptyHint="Leave empty and children pay the adult price."
          />
        </div>
      )}
    </div>
  )
}

const HotelFields = ({ builder, index }: FieldsProps) => {
  const service = builder.values.services[index]!
  const path = (field: ServiceField) => servicePath(index, field)
  const hotelId = hotelIdOf(service, builder.pickers.hotels)
  const hotel = usePickedHotel(hotelId)
  const rooms = (hotel?.roomTypes ?? []).filter((type) => !type.archivedAt)
  const { setValue } = builder.form
  const [line] = builder.totals.linesByService[index] ?? []
  return (
    <div className="flex flex-col gap-4">
      <div className={GRID}>
        <BuilderCombo
          builder={builder}
          name={path('hotelId')}
          label="Hotel"
          placeholder="Select a hotel"
          value={hotelId}
          options={builder.pickers.hotels.map((row) => ({ value: row.id, label: row.name }))}
          onPick={() => {
            setValue(path('roomTypeId'), '')
            setValue(path('label'), '')
          }}
        />
        <BuilderCombo
          builder={builder}
          name={path('roomTypeId')}
          label="Room type"
          placeholder="Select a room type"
          options={rooms.map((type) => ({ value: type.id, label: type.name }))}
        />
        <CountField builder={builder} name={path('rooms')} label="Rooms" />
        <CountField builder={builder} name={path('nights')} label="Nights" />
      </div>
      <PriceField
        builder={builder}
        index={index}
        field="unitPrice"
        label="Price a room a night"
        line={line}
        rateName={`Rate on ${formatCalendarDate(builder.totals.rateDate)}`}
        emptyHint="Leave empty to use the rate on the travel start date."
      />
    </div>
  )
}

const VehicleFields = ({ builder, index }: FieldsProps) => {
  const path = (field: ServiceField) => servicePath(index, field)
  const [line] = builder.totals.linesByService[index] ?? []
  return (
    <div className="flex flex-col gap-4">
      <BuilderCombo
        builder={builder}
        name={path('vehicleId')}
        label="Vehicle"
        placeholder="Select a vehicle"
        options={builder.pickers.vehicles.map((row) => ({ value: row.id, label: row.name }))}
      />
      <div className={GRID}>
        <CountField builder={builder} name={path('vehicles')} label="Vehicles" />
        <CountField builder={builder} name={path('days')} label="Days" />
      </div>
      <PriceField
        builder={builder}
        index={index}
        field="unitPrice"
        label="Price a vehicle a day"
        line={line}
        rateName={`Rate on ${formatCalendarDate(builder.totals.rateDate)}`}
        emptyHint="Leave empty to use the rate on the travel start date."
      />
    </div>
  )
}

const ExtraFields = ({ builder, index }: FieldsProps) => {
  const path = (field: ServiceField) => servicePath(index, field)
  return (
    <div className="flex flex-col gap-4">
      <TextField
        label="Description"
        maxLength={200}
        error={builder.errorOf(path('description'))}
        {...builder.form.register(path('description'))}
      />
      <div className={GRID}>
        <CountField builder={builder} name={path('quantity')} label="Quantity" />
        <MoneyField builder={builder} name={path('unitPrice')} label="Price each" />
      </div>
    </div>
  )
}

const FIELDS = { trip: TripFields, hotel: HotelFields, vehicle: VehicleFields, extra: ExtraFields }

/** A service's choices, counts and price (spec M4-03 AC-4, AC-5). */
const ServiceFields = (props: FieldsProps) => {
  const kind = props.builder.values.services[props.index]?.kind
  if (!kind) return null
  const Fields = FIELDS[kind]
  return <Fields {...props} />
}

export default ServiceFields
