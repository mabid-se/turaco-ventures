import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import TextField from '@/app/_components/shared/form/TextField'
import { PICKUP_CITIES } from '@/lib/constants'
import type { ComponentProps, Ref } from 'react'

type CityFieldProps = {
  label: string
  id?: string
  error?: string
  /** The hint under the field; `null` drops it (the profile's own city, spec M2-07). */
  description?: string | null
  /** The chosen city; drive it with react-hook-form's Controller. */
  value: string
  onChange: (value: string) => void
  ref?: Ref<HTMLButtonElement>
  /** Set while "Other city" is chosen: shows "Which city?" with this input and its error. */
  otherCity?: { inputProps: Omit<ComponentProps<'input'>, 'id'>; error?: string }
}

/**
 * The shared start or pickup city (spec M1-06 Decision Q5): the listed cities, then "Other city", which asks "Which
 * city?". Used by the quote form's "Starting from" and the transport dialog's "Pickup city". The searchable dropdown
 * since spec M2-13.
 */
const CityField = (props: CityFieldProps) => {
  const { label, id, error, value, onChange, ref, otherCity } = props
  const { description = 'We can start from any city in Pakistan.' } = props
  return (
    <div className="grid gap-4">
      <ComboboxField
        id={id}
        label={label}
        description={description ?? undefined}
        error={error}
        options={PICKUP_CITIES}
        value={value}
        onChange={onChange}
        ref={ref}
      />
      {otherCity && (
        <TextField
          label="Which city?"
          autoComplete="address-level2"
          error={otherCity.error}
          {...otherCity.inputProps}
        />
      )}
    </div>
  )
}

export default CityField
