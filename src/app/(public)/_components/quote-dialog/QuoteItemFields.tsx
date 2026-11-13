'use client'

import DateField from '@/app/_components/shared/form/DateField'
import FieldFrame from '@/app/_components/shared/form/FieldFrame'
import TextField from '@/app/_components/shared/form/TextField'
import type { QuoteDialogState, QuoteFormInput, QuoteItem } from '@/hooks/use-quote-dialog'
import { PICKUP_CITIES, ROOM_TYPE_ANY } from '@/lib/constants'
import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Controller, type FieldPath, useWatch } from 'react-hook-form'

type Form = QuoteDialogState['form']
type FieldName = FieldPath<QuoteFormInput>

/** The id of the field that gets focus when the dialog opens (spec M1-05 AC-6) or after "Change details". */
export const firstFieldId = (item: QuoteItem) => {
  if (item.kind === 'vehicle') return 'quote-vehicles'
  return item.hotel.roomTypes.length > 0 ? 'quote-room-type' : 'quote-rooms'
}

const LEGEND = 'col-span-2 mb-3 text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase'
const CELL = 'col-span-2 sm:col-span-1'

type SelectProps = {
  id: string
  label: string
  options: { value: string; label: string }[]
  error?: string
  registration: Omit<ComponentProps<'select'>, 'id'>
}

/** A native select, as the mockup and PhoneField use: phones show their own picker. */
const NativeSelectField = ({ id, label, options, error, registration }: SelectProps) => (
  <FieldFrame label={label} id={id} error={error}>
    {(control) => (
      <div className="relative">
        <select
          {...registration}
          {...control}
          className="h-11 w-full cursor-pointer appearance-none rounded-md border border-input bg-card pr-9 pl-3.5 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 aria-invalid:border-destructive"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      </div>
    )}
  </FieldFrame>
)

/** A whole-number field ("Rooms", "Adults"); the form checks the range. */
const CountField = ({ form, name, label, id }: { form: Form; name: FieldName; label: string; id?: string }) => (
  <TextField
    id={id}
    label={label}
    type="number"
    inputMode="numeric"
    error={form.formState.errors[name]?.message}
    {...form.register(name)}
  />
)

const DateInput = (props: { form: Form; name: FieldName; label: string; min: string; month?: string }) => (
  <Controller
    control={props.form.control}
    name={props.name}
    render={({ field, fieldState }) => (
      <DateField
        label={props.label}
        value={field.value}
        onChange={field.onChange}
        ref={field.ref}
        min={props.min}
        month={props.month}
        error={fieldState.error?.message}
      />
    )}
  />
)

const People = ({ form }: { form: Form }) => (
  <>
    <div>
      <CountField form={form} name="adults" label="Adults" />
    </div>
    <div>
      <CountField form={form} name="childCount" label="Children (under 12)" />
    </div>
  </>
)

type ItemFieldsProps = { quote: QuoteDialogState; item: QuoteItem }

/**
 * "Your hotel booking" or "Your transport" (spec M1-05 AC-7, AC-8, mockups m1-06 and m1-07): one column on phones, two
 * from sm. The hotel's room type is optional ("Let us choose") and hidden when the hotel lists none.
 */
const QuoteItemFields = ({ quote, item }: ItemFieldsProps) => {
  const { form, today } = quote
  const checkIn = useWatch({ control: form.control, name: 'checkIn' })

  if (item.kind === 'vehicle') {
    return (
      <fieldset className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5">
        <legend className={LEGEND}>Your transport</legend>
        <div>
          <CountField form={form} name="vehicles" label="Vehicles" id="quote-vehicles" />
        </div>
        <div>
          <NativeSelectField
            id="quote-pickup"
            label="Pickup city"
            options={PICKUP_CITIES}
            error={form.formState.errors.pickup?.message}
            registration={form.register('pickup')}
          />
        </div>
        <div className={CELL}>
          <DateInput form={form} name="startDate" label="Start date" min={today} />
        </div>
        <div className={CELL}>
          <CountField form={form} name="days" label="Days" />
        </div>
        <People form={form} />
      </fieldset>
    )
  }

  const roomTypes = [
    { value: ROOM_TYPE_ANY, label: 'Let us choose' },
    ...item.hotel.roomTypes.map((room) => ({ value: room.id, label: `${room.name} (${room.capacity} people)` })),
  ]
  return (
    <fieldset className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5">
      <legend className={LEGEND}>Your hotel booking</legend>
      {item.hotel.roomTypes.length > 0 && (
        <div className={CELL}>
          <NativeSelectField
            id="quote-room-type"
            label="Room type"
            options={roomTypes}
            error={form.formState.errors.roomTypeId?.message}
            registration={form.register('roomTypeId')}
          />
        </div>
      )}
      <div className={CELL}>
        <CountField form={form} name="rooms" label="Rooms" id="quote-rooms" />
      </div>
      <div className={CELL}>
        <DateInput form={form} name="checkIn" label="Check-in" min={today} />
      </div>
      <div className={CELL}>
        <DateInput form={form} name="checkOut" label="Check-out" min={today} month={checkIn || undefined} />
      </div>
      <People form={form} />
    </fieldset>
  )
}

export default QuoteItemFields
