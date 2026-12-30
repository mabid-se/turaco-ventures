import { Check, CircleAlert } from 'lucide-react'
import { useId } from 'react'

type TicksFieldProps = {
  legend: string
  hint?: string
  options: readonly { value: string; label: string }[]
  /** The ticked values, in the options' order; drive it with react-hook-form's Controller. */
  value: readonly string[]
  onChange: (values: string[]) => void
  error?: string
  /** Shows the required star; the day's meals are optional (spec M3-07 AC-3). */
  required?: boolean
}

/**
 * Several picks as chips that tick on and off (mockup `m3-06` categories and destinations, like the vendor types).
 * Native checkboxes; the list keeps the options' order whatever the order of the clicks.
 */
const TicksField = ({ legend, hint, options, value, onChange, error, required = true }: TicksFieldProps) => {
  const id = useId()
  const toggle = (picked: string, on: boolean) =>
    onChange(options.map((option) => option.value).filter((item) => (item === picked ? on : value.includes(item))))

  return (
    <fieldset aria-describedby={`${id}-hint ${id}-error`} className="grid gap-2">
      <legend className="mb-2 text-sm leading-tight font-semibold">
        {legend}{' '}
        {required && (
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        )}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="group/chip inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-input px-4 text-sm font-semibold transition hover:bg-accent active:scale-95 has-checked:border-transparent has-checked:bg-secondary has-checked:text-secondary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/35 motion-reduce:transition-none"
          >
            <input
              type="checkbox"
              value={option.value}
              checked={value.includes(option.value)}
              aria-invalid={error ? true : undefined}
              onChange={(event) => toggle(option.value, event.target.checked)}
              className="sr-only"
            />
            <Check aria-hidden="true" className="hidden size-4 group-has-checked/chip:block" />
            {option.label}
          </label>
        ))}
      </div>
      <p id={`${id}-hint`} className="text-sm text-muted-foreground empty:hidden">
        {hint}
      </p>
      <p id={`${id}-error`} className="flex items-start gap-2 text-sm text-destructive empty:hidden">
        {error && (
          <>
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {error}
          </>
        )}
      </p>
    </fieldset>
  )
}

export default TicksField
