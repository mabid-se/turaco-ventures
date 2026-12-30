'use client'

import ComboboxField, { type ComboOptions } from '@/app/_components/shared/form/ComboboxField'
import DateField from '@/app/_components/shared/form/DateField'
import FieldFrame from '@/app/_components/shared/form/FieldFrame'
import TextField from '@/app/_components/shared/form/TextField'
import type { QuotationBuilderState } from '@/hooks/use-quotation-builder'
import type { BuilderField } from '@/lib/quotation-answers'
import type { ServiceField } from '@/lib/quotation-builder'
import { Controller } from 'react-hook-form'

/*
  The builder's inputs (spec M4-03 UI states): each shows the form's own check, a save's or the preview's message
  (builder.errorOf), and lists and dates go through Controller so a marked field can take the focus.
*/

type FieldProps = { builder: QuotationBuilderState; name: BuilderField; label: string; description?: string }

/** `services.<index>.<field>`. */
export const servicePath = (index: number, field: ServiceField) => `services.${index}.${field}` as const

type ComboProps = FieldProps & {
  options: ComboOptions
  placeholder?: string
  /** Shown instead of the form's value (a saved hotel line knows its hotel only by name). */
  value?: string
  onPick?: (value: string) => void
}

export const BuilderCombo = ({
  builder,
  name,
  label,
  description,
  options,
  placeholder,
  value,
  onPick,
}: ComboProps) => (
  <Controller
    control={builder.form.control}
    name={name}
    render={({ field }) => (
      <ComboboxField
        label={label}
        description={description}
        options={options}
        placeholder={placeholder}
        value={value ?? String(field.value)}
        onChange={(picked) => {
          field.onChange(picked)
          onPick?.(picked)
        }}
        ref={field.ref}
        error={builder.errorOf(name)}
      />
    )}
  />
)

export const BuilderDate = ({ builder, name, label, description, min }: FieldProps & { min?: string }) => (
  <Controller
    control={builder.form.control}
    name={name}
    render={({ field }) => (
      <DateField
        label={label}
        description={description}
        value={String(field.value)}
        onChange={field.onChange}
        ref={field.ref}
        min={min}
        error={builder.errorOf(name)}
      />
    )}
  />
)

/** A whole number: people, rooms, nights, vehicles, days or a quantity. */
export const CountField = ({ builder, name, label, min = 0 }: FieldProps & { min?: number }) => (
  <TextField
    label={label}
    type="number"
    inputMode="numeric"
    min={min}
    error={builder.errorOf(name)}
    {...builder.form.register(name)}
  />
)

/** Whole rupees, in one box with "PKR" in front (mockup m4-03); "7,500" is read as 7500. */
export const MoneyField = ({
  builder,
  name,
  label,
  description,
  placeholder,
}: FieldProps & { placeholder?: string }) => (
  <FieldFrame label={label} description={description} error={builder.errorOf(name)}>
    {(control) => (
      <div className="flex h-11 min-w-0 rounded-md border border-input bg-card transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/35 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20">
        <span
          aria-hidden="true"
          className="flex items-center rounded-l-md border-r border-input bg-muted px-3 text-sm font-semibold text-muted-foreground"
        >
          PKR
        </span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 rounded-r-md bg-transparent px-3 text-right text-base tabular-nums outline-none placeholder:text-muted-foreground"
          {...builder.form.register(name)}
          {...control}
        />
      </div>
    )}
  </FieldFrame>
)
