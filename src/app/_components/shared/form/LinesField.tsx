import { ArrowDown, ArrowUp, CircleAlert, Plus, X } from 'lucide-react'
import { type Ref, useId } from 'react'

import LabelText from '@/app/_components/shared/form/LabelText'
import { Button } from '@/app/_components/ui/button'
import { Input } from '@/app/_components/ui/input'

type LinesFieldProps = {
  legend: string
  hint?: string
  addLabel: string
  placeholder: string
  max: number
  /** Shown in place of "2 of 20" when lists share one limit, such as "9 of 40" (spec M3-07 AC-6); '' shows none. */
  count?: string
  /** The longest line the boxes take. */
  maxLength?: number
  value: readonly string[]
  onChange: (lines: string[]) => void
  /** A message under a line, by its place in the list. */
  errors?: readonly (string | undefined)[]
  ref?: Ref<HTMLFieldSetElement>
}

const moved = (lines: readonly string[], from: number, to: number) => {
  const next = [...lines]
  const [line] = next.splice(from, 1)
  next.splice(to, 0, line!)
  return next
}

/**
 * A short list of one-line texts, such as travel tips (spec M3-03 AC-5, mockup `m3-03`): edit each line, add one up
 * to the most allowed, move it up or down, or remove it. Empty lines are dropped when saved.
 */
const LinesField = ({
  legend,
  hint,
  addLabel,
  placeholder,
  max,
  count,
  maxLength,
  value,
  onChange,
  errors = [],
  ref,
}: LinesFieldProps) => {
  const id = useId()
  const change = (index: number, line: string) => onChange(value.map((old, at) => (at === index ? line : old)))

  return (
    <fieldset ref={ref} className="grid content-start gap-2">
      <legend className="mb-2 text-sm leading-tight font-semibold">
        <LabelText text={legend} />
      </legend>
      <ol className="grid gap-2 empty:hidden">
        {value.map((line, index) => {
          const number = index + 1
          const errorId = `${id}-${index}-error`
          return (
            <li key={index} className="grid gap-1">
              <div className="flex items-center gap-1">
                <label htmlFor={`${id}-${index}`} className="sr-only">
                  {legend} {number}
                </label>
                <Input
                  id={`${id}-${index}`}
                  value={line}
                  placeholder={placeholder}
                  maxLength={maxLength}
                  aria-invalid={errors[index] ? true : undefined}
                  aria-describedby={errors[index] ? errorId : undefined}
                  onChange={(event) => change(index, event.target.value)}
                  className="min-w-0 flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Move line ${number} up`}
                  disabled={index === 0}
                  onClick={() => onChange(moved(value, index, index - 1))}
                >
                  <ArrowUp aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Move line ${number} down`}
                  disabled={index === value.length - 1}
                  onClick={() => onChange(moved(value, index, index + 1))}
                  className="max-sm:hidden"
                >
                  <ArrowDown aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove line ${number}`}
                  onClick={() => onChange(value.filter((_, at) => at !== index))}
                  className="text-destructive"
                >
                  <X aria-hidden="true" />
                </Button>
              </div>
              {errors[index] && (
                <p id={errorId} className="flex items-start gap-2 text-sm text-destructive">
                  <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  {errors[index]}
                </p>
              )}
            </li>
          )
        })}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" disabled={value.length >= max} onClick={() => onChange([...value, ''])}>
          <Plus aria-hidden="true" />
          {addLabel}
        </Button>
        <p className="text-sm text-muted-foreground">{count ?? `${value.length} of ${max}`}</p>
      </div>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </fieldset>
  )
}

export default LinesField
