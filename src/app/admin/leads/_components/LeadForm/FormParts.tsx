'use client'

import CityField from '@/app/_components/shared/form/CityField'
import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import DateField from '@/app/_components/shared/form/DateField'
import TextField from '@/app/_components/shared/form/TextField'
import type { LeadFields, LeadForm } from '@/hooks/use-lead-form'
import { OTHER_CITY } from '@/lib/constants'
import type { LeadFormInput } from '@/lib/lead-form'
import { destinationOptions, SOMEWHERE_ELSE } from '@/lib/quote-page'
import type { ComponentProps } from 'react'
import { Controller, useWatch } from 'react-hook-form'

/*
  The staff form's request inputs (spec M4-02 UI states): the website quote form's fields and lists (m1-08), with no
  stars, since only name, phone, source and request type are needed (API M4-01 Q1 B).
*/

type Name = keyof LeadFormInput
export type FieldsProps = { fields: LeadFields }

export const HALF = 'col-span-2 sm:col-span-1'
export const GRID = 'grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5'

type FormComboProps = Omit<ComponentProps<typeof ComboboxField>, 'value' | 'onChange' | 'error' | 'ref'> & {
  form: LeadForm
  name: Name
  /** Runs after the form has the new value (a trip fills its destination and days). */
  onPick?: (value: string) => void
}

/** A searchable list, wired through Controller so an error focuses it. */
export const FormCombo = ({ form, name, onPick, ...field }: FormComboProps) => (
  <Controller
    control={form.control}
    name={name}
    render={({ field: control, fieldState }) => (
      <ComboboxField
        {...field}
        value={control.value}
        onChange={(value) => {
          control.onChange(value)
          onPick?.(value)
        }}
        ref={control.ref}
        error={fieldState.error?.message}
      />
    )}
  />
)

/** A calendar date (`YYYY-MM-DD`). */
export const FormDate = ({ form, name, label, min }: { form: LeadForm; name: Name; label: string; min?: string }) => (
  <Controller
    control={form.control}
    name={name}
    render={({ field, fieldState }) => (
      <DateField
        label={label}
        value={field.value}
        onChange={field.onChange}
        ref={field.ref}
        min={min}
        error={fieldState.error?.message}
      />
    )}
  />
)

/** A whole number: days, people, rooms or vehicles. */
export const CountField = ({ form, name, label }: { form: LeadForm; name: Name; label: string }) => (
  <TextField
    id={`lead-${name}`}
    label={label}
    type="number"
    inputMode="numeric"
    min={0}
    error={form.formState.errors[name]?.message}
    {...form.register(name)}
  />
)

/** Adults and children, half a row each. */
export const PeopleFields = ({ fields }: FieldsProps) => (
  <>
    <div>
      <CountField form={fields.form} name="adults" label="Adults" />
    </div>
    <div>
      <CountField form={fields.form} name="children" label="Children (under 12)" />
    </div>
  </>
)

/** A city from the list, or "Other city" with "Which city?" (the trip's start or the pickup). */
export const StartCityField = ({ form, label }: { form: LeadForm; label: string }) => {
  const startCity = useWatch({ control: form.control, name: 'startCity' })
  const { errors } = form.formState
  const otherCity =
    startCity === OTHER_CITY ? { error: errors.otherCity?.message, inputProps: form.register('otherCity') } : undefined
  return (
    <Controller
      control={form.control}
      name="startCity"
      render={({ field }) => (
        <CityField label={label} value={field.value} onChange={field.onChange} ref={field.ref} otherCity={otherCity} />
      )}
    />
  )
}

/** "Destination", with "Where would you like to go?" for "Somewhere else" (trips and hotels). */
export const PlaceFields = ({ fields }: FieldsProps) => {
  const { form, options } = fields
  const destination = useWatch({ control: form.control, name: 'destination' })
  return (
    <div className={`${HALF} grid gap-4`}>
      <FormCombo
        form={form}
        name="destination"
        label="Destination"
        options={destinationOptions(options.destinations)}
      />
      {destination === SOMEWHERE_ELSE && (
        <TextField
          label="Where would you like to go? (optional)"
          placeholder="For example Shimshal or Kumrat Valley"
          error={form.formState.errors.destinationText?.message}
          {...form.register('destinationText')}
        />
      )}
    </div>
  )
}

/** Under the trip, hotel and vehicle lists (Q3 A): only published items are listed. */
export const NotListed = ({ choose }: { choose: string }) => (
  <p className="text-sm text-muted-foreground">
    Not on the list? Choose &quot;{choose}&quot;, write it in &quot;What the customer said&quot; and ask an admin,
    operations or the super admin to add it.
  </p>
)
