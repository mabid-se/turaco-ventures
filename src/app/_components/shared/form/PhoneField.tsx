import FieldFrame from '@/app/_components/shared/form/FieldFrame'
import TextField from '@/app/_components/shared/form/TextField'
import { Input } from '@/app/_components/ui/input'
import type { PhoneCountryOption } from '@/lib/constants'
import { ChevronDown } from 'lucide-react'
import { type ComponentProps, useId } from 'react'

type PhoneFieldProps = {
  label: string
  description?: string
  /** The number's error; any value marks the number input invalid. */
  error?: string
  required?: boolean
  id?: string
  options: readonly PhoneCountryOption[]
  /** Spread `register('country')` here. */
  countryProps?: ComponentProps<'select'>
  /** Spread `register('phoneNumber')` here. */
  numberProps?: Omit<ComponentProps<'input'>, 'id' | 'type'>
  /** Set when "Other countries" is chosen: shows the country code input. */
  otherCode?: { error?: string; inputProps?: Omit<ComponentProps<'input'>, 'id'> }
}

/**
 * Phone number with a country code (spec M1-02 AC-4; reused by M1-06). A native select keeps the phone's own picker.
 * "Other countries" asks for the code in its own field, so overseas visitors can use any code.
 */
const PhoneField = (props: PhoneFieldProps) => {
  const { label, description, error, required, id, options, countryProps, numberProps, otherCode } = props
  const countryId = useId()

  return (
    <div className="grid gap-4">
      <FieldFrame label={label} description={description} error={error} required={required} id={id}>
        {(control) => (
          <div className="flex gap-2">
            <label htmlFor={countryId} className="sr-only">
              Country code
            </label>
            <div className="relative w-36 shrink-0">
              <select
                id={countryId}
                defaultValue={options[0]?.value}
                {...countryProps}
                className="h-11 w-full cursor-pointer appearance-none rounded-md border border-input bg-card pr-9 pl-3.5 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35"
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
            <Input type="tel" autoComplete="tel-national" inputMode="tel" {...numberProps} {...control} />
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
