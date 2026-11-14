import NativeSelectField from '@/app/_components/shared/form/NativeSelectField'
import TextField from '@/app/_components/shared/form/TextField'
import { PICKUP_CITIES } from '@/lib/constants'
import type { ComponentProps } from 'react'

type CityFieldProps = {
  label: string
  id?: string
  error?: string
  /** Spread `register('pickup')` here. */
  selectProps: Omit<ComponentProps<'select'>, 'id' | 'children'>
  /** Set while "Other city" is chosen: shows "Which city?" with this input and its error. */
  otherCity?: { inputProps: Omit<ComponentProps<'input'>, 'id'>; error?: string }
}

/**
 * The shared start or pickup city (spec M1-06 Decision Q5): the listed cities, then "Other city", which asks "Which
 * city?". Used by the quote form's "Starting from" and the transport dialog's "Pickup city".
 */
const CityField = ({ label, id, error, selectProps, otherCity }: CityFieldProps) => (
  <div className="grid gap-4">
    <NativeSelectField
      id={id}
      label={label}
      description="We can start from any city in Pakistan."
      error={error}
      options={PICKUP_CITIES}
      selectProps={selectProps}
    />
    {otherCity && (
      <TextField label="Which city?" autoComplete="address-level2" error={otherCity.error} {...otherCity.inputProps} />
    )}
  </div>
)

export default CityField
