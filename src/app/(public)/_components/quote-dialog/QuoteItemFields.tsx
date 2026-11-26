'use client'

import CityField from '@/app/_components/shared/form/CityField'
import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import DateField from '@/app/_components/shared/form/DateField'
import TextField from '@/app/_components/shared/form/TextField'
import type { QuoteFormInput, QuoteItem } from '@/hooks/use-quote-dialog'
import { OTHER_CITY, ROOM_TYPE_ANY } from '@/lib/constants'
import { Controller, type FieldErrors, type Path, type UseFormReturn, useWatch } from 'react-hook-form'

/** The fields this component reads; the dialog's form and the M1-06 quote form both have them. */
export type ItemFieldValues = Pick<
  QuoteFormInput,
  'roomTypeId' | 'rooms' | 'checkIn' | 'checkOut' | 'vehicles' | 'pickup' | 'otherCity' | 'startDate' | 'days'
> &
  Pick<QuoteFormInput, 'adults' | 'childCount'>

type ItemName = keyof ItemFieldValues
type RoomType = { id: string; name: string; capacity: number }

/** The id of the field that gets focus when the dialog opens (spec M1-05 AC-6) or after "Change details". */
export const firstFieldId = (item: QuoteItem) => {
  if (item.kind === 'vehicle') return 'quote-vehicles'
  return item.hotel.roomTypes.length > 0 ? 'quote-room-type' : 'quote-rooms'
}

const LEGEND =
  'col-span-2 mb-3 text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase data-[hidden=true]:sr-only'
const CELL = 'col-span-2 sm:col-span-1'

type ItemFieldsProps<Values extends ItemFieldValues, Output> = {
  form: UseFormReturn<Values, unknown, Output>
  today: string
  kind: QuoteItem['kind']
  /** The chosen hotel's room types; none hides "Room type" ("Let us choose a hotel" has none). */
  roomTypes?: readonly RoomType[]
  /** The quote form names the group by its step heading, so its legend is for screen readers only. */
  hideLegend?: boolean
}

/**
 * "Your hotel booking" or "Your transport" (spec M1-05 AC-7, AC-8, mockups m1-06 and m1-07; reused by the M1-06 quote
 * form): one column on phones, two from sm. The room type is optional ("Let us choose") and hidden when the hotel lists
 * none. The pickup city is the shared city field (M1-06 Decision Q5).
 */
const QuoteItemFields = <Values extends ItemFieldValues, Output>(props: ItemFieldsProps<Values, Output>) => {
  const { form, today, kind, roomTypes = [], hideLegend = false } = props
  // The names exist on every form this takes (ItemFieldValues); react-hook-form types them per form.
  const name = (field: ItemName) => field as Path<Values>
  const errors = form.formState.errors as FieldErrors<ItemFieldValues>
  const checkIn = String(useWatch({ control: form.control, name: name('checkIn') }) ?? '')
  const pickup = useWatch({ control: form.control, name: name('pickup') })

  const count = (field: ItemName, label: string, id?: string) => (
    <TextField
      id={id}
      label={label}
      type="number"
      inputMode="numeric"
      error={errors[field]?.message}
      {...form.register(name(field))}
    />
  )
  const date = (field: ItemName, label: string, month?: string) => (
    <Controller
      control={form.control}
      name={name(field)}
      render={({ field: control, fieldState }) => (
        <DateField
          label={label}
          value={String(control.value ?? '')}
          onChange={control.onChange}
          ref={control.ref}
          min={today}
          month={month}
          error={fieldState.error?.message}
        />
      )}
    />
  )
  const people = (
    <>
      <div>{count('adults', 'Adults')}</div>
      <div>{count('childCount', 'Children (under 12)')}</div>
    </>
  )

  if (kind === 'vehicle') {
    const otherCity =
      pickup === OTHER_CITY
        ? { error: errors.otherCity?.message, inputProps: form.register(name('otherCity')) }
        : undefined
    return (
      <fieldset className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5">
        <legend data-hidden={hideLegend} className={LEGEND}>
          Your transport
        </legend>
        <div>{count('vehicles', 'Vehicles', 'quote-vehicles')}</div>
        <div className="col-span-2 sm:col-span-1">
          <Controller
            control={form.control}
            name={name('pickup')}
            render={({ field }) => (
              <CityField
                id="quote-pickup"
                label="Pickup city"
                error={errors.pickup?.message}
                value={String(field.value ?? '')}
                onChange={field.onChange}
                ref={field.ref}
                otherCity={otherCity}
              />
            )}
          />
        </div>
        <div className={CELL}>{date('startDate', 'Start date')}</div>
        <div className={CELL}>{count('days', 'Days')}</div>
        {people}
      </fieldset>
    )
  }

  const roomTypeOptions = [
    { value: ROOM_TYPE_ANY, label: 'Let us choose' },
    ...roomTypes.map((room) => ({ value: room.id, label: `${room.name} (${room.capacity} people)` })),
  ]
  return (
    <fieldset className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5">
      <legend data-hidden={hideLegend} className={LEGEND}>
        Your hotel booking
      </legend>
      {roomTypes.length > 0 && (
        <div className={CELL}>
          <Controller
            control={form.control}
            name={name('roomTypeId')}
            render={({ field }) => (
              <ComboboxField
                id="quote-room-type"
                label="Room type"
                options={roomTypeOptions}
                error={errors.roomTypeId?.message}
                value={String(field.value ?? '')}
                onChange={field.onChange}
                ref={field.ref}
              />
            )}
          />
        </div>
      )}
      <div className={CELL}>{count('rooms', 'Rooms', 'quote-rooms')}</div>
      <div className={CELL}>{date('checkIn', 'Check-in')}</div>
      <div className={CELL}>{date('checkOut', 'Check-out', checkIn || undefined)}</div>
      {people}
    </fieldset>
  )
}

export default QuoteItemFields
