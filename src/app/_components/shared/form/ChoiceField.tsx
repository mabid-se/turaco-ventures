import type { ComponentProps, ReactNode } from 'react'

export type ChoiceOption = { value: string; label: string; icon?: ReactNode }

type ChoiceFieldProps = {
  legend: string
  options: readonly ChoiceOption[]
  /** Spread `register('name')` here; every radio gets it. */
  inputProps: Omit<ComponentProps<'input'>, 'type' | 'value'>
}

/** One choice from a few, as radio chips under a legend (spec M1-02 AC-4; reused by M1-06). */
const ChoiceField = ({ legend, options, inputProps }: ChoiceFieldProps) => (
  <fieldset>
    <legend className="text-sm leading-tight font-semibold">{legend}</legend>
    <div className="mt-2 grid grid-cols-2 gap-2 sm:max-w-sm">
      {options.map((option) => (
        <label
          key={option.value}
          className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-input px-3 text-sm font-semibold has-checked:border-foreground has-checked:bg-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/35"
        >
          <input type="radio" value={option.value} className="size-4 accent-primary" {...inputProps} />
          {option.icon}
          {option.label}
        </label>
      ))}
    </div>
  </fieldset>
)

export default ChoiceField
