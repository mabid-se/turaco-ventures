'use client'

import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import type { QuoteFormState } from '@/hooks/use-quote-form'
import type { ComponentProps } from 'react'
import { Controller } from 'react-hook-form'

type ChoiceName = 'destination' | 'trip' | 'departure' | 'category' | 'addHotel' | 'addVehicle' | 'hotel' | 'vehicle'

type FormChoiceProps = Omit<ComponentProps<typeof ComboboxField>, 'value' | 'onChange' | 'error' | 'ref'> & {
  quote: QuoteFormState
  name: ChoiceName
  /** Runs after the form has the new value (a trip fills its destination and days). */
  onPick?: (value: string) => void
}

/** A searchable dropdown of the quote form (spec M2-13), wired through Controller so an error focuses it. */
const FormChoice = ({ quote, name, onPick, ...field }: FormChoiceProps) => (
  <Controller
    control={quote.form.control}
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

export default FormChoice
