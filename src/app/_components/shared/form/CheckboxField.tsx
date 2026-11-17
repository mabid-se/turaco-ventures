import type { ComponentProps } from 'react'

type CheckboxFieldProps = Omit<ComponentProps<'input'>, 'type'> & { label: string }

/**
 * A checkbox with its label as the 44 px tap target, as on the login mockup ("Keep me signed in", spec M2-01 AC-2).
 * Native, so `register('name')` works directly; the tick takes the primary colour.
 */
const CheckboxField = ({ label, ...inputProps }: CheckboxFieldProps) => (
  <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
    <input type="checkbox" {...inputProps} className="size-5 accent-primary" />
    {label}
  </label>
)

export default CheckboxField
