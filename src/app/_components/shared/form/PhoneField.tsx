'use client'

import { Combobox } from '@/app/_components/shared/form/ComboboxField'
import FieldFrame from '@/app/_components/shared/form/FieldFrame'
import TextField from '@/app/_components/shared/form/TextField'
import { Input } from '@/app/_components/ui/input'
import type { PhoneCountryOption } from '@/lib/constants'
import { type ComponentProps, type Ref, useId } from 'react'

type PhoneFieldProps = {
  label: string
  description?: string
  /** The number's error; any value marks the whole box invalid. */
  error?: string
  required?: boolean
  id?: string
  options: readonly PhoneCountryOption[]
  /** The chosen country code value; drive it with react-hook-form's Controller. */
  country: { value: string; onChange: (value: string) => void; ref?: Ref<HTMLButtonElement> }
  /** Spread `register('phoneNumber')` here. */
  numberProps?: Omit<ComponentProps<'input'>, 'id' | 'type'>
  /** Set when "Other countries" is chosen: shows the country code input. */
  otherCode?: { error?: string; inputProps?: Omit<ComponentProps<'input'>, 'id'> }
}

const BOX =
  'flex h-11 min-w-0 rounded-md border border-input bg-card transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/35 data-[invalid=true]:border-destructive data-[invalid=true]:ring-3 data-[invalid=true]:ring-destructive/20 dark:data-[invalid=true]:border-destructive/50 dark:data-[invalid=true]:ring-destructive/40'

/**
 * Phone number with a country code (spec M1-02 AC-4; reused by M1-06). The code is the searchable dropdown, joined to
 * the number in one box with one border, one focus ring and one error (spec M2-13 AC-10). "Other countries" asks for the
 * code in its own field, so overseas visitors can use any code.
 */
const PhoneField = (props: PhoneFieldProps) => {
  const { label, description, error, required, id, options, country, numberProps, otherCode } = props
  const countryId = useId()

  return (
    <div className="grid gap-4">
      <FieldFrame label={label} description={description} error={error} required={required} id={id}>
        {(control) => (
          <div role="group" aria-label={label} data-invalid={Boolean(error)} className={BOX}>
            <label htmlFor={countryId} className="sr-only">
              Country code
            </label>
            <Combobox
              label="Country code"
              options={options}
              value={country.value}
              onChange={country.onChange}
              ref={country.ref}
              control={{ id: countryId }}
              variant="inset"
              className="w-36"
            />
            <Input
              type="tel"
              autoComplete="tel-national"
              inputMode="tel"
              {...numberProps}
              {...control}
              className="h-full rounded-l-none border-0 bg-transparent focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent"
            />
          </div>
        )}
      </FieldFrame>
      {otherCode && (
        <TextField
          label="Country code"
          placeholder="+49"
          inputMode="tel"
          autoComplete="tel-country-code"
          required={required}
          error={otherCode.error}
          {...otherCode.inputProps}
        />
      )}
    </div>
  )
}

export default PhoneField
