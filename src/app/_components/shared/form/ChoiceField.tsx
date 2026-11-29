import { cva } from 'class-variance-authority'
import type { ComponentProps, ReactNode } from 'react'

export type ChoiceOption = { value: string; label: string; icon?: ReactNode; line?: string }

type ChoiceFieldProps = {
  legend: string
  options: readonly ChoiceOption[]
  /** Spread `register('name')` here; every radio gets it. */
  inputProps: Omit<ComponentProps<'input'>, 'type' | 'value'>
  /**
   * `chip`: small radios in a row (contact choice). `card`: radio cards with an icon and a second line (M1-06).
   * `list`: stacked rows with a visible radio and a second line (the staff roles, M2-06).
   */
  variant?: ChoiceVariant
}

type ChoiceVariant = 'chip' | 'card' | 'list'

const choiceList = cva('mt-2 grid gap-2', {
  variants: { variant: { chip: 'grid-cols-2 sm:max-w-sm', card: 'gap-3 sm:grid-cols-3', list: '' } },
})

const choice = cva(
  'flex min-h-11 cursor-pointer gap-2 rounded-md border border-input transition-colors has-checked:border-foreground has-checked:bg-accent',
  {
    variants: {
      variant: {
        chip: 'items-center px-3 text-sm font-semibold has-focus-visible:ring-3 has-focus-visible:ring-ring/35',
        card: 'items-start gap-3 rounded-xl p-4 hover:bg-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
        list: 'items-start gap-3 rounded-xl p-3 hover:bg-accent has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:ring-3 has-focus-visible:ring-ring/35',
      },
    },
  },
)

const radio = cva('size-4 accent-primary', {
  variants: { variant: { chip: '', card: 'sr-only', list: 'mt-1 shrink-0' } },
})

const ChoiceText = ({ option, variant, id }: { option: ChoiceOption; variant: ChoiceVariant; id: string }) => {
  if (variant === 'chip') {
    console.log('')
    return (
      <>
        {option.icon}
        {option.label}
      </>
    )
  }
  return (
    <>
      {option.icon && (
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
          {option.icon}
        </span>
      )}
      <span>
        <span id={`${id}-label`} className="block font-semibold">
          {option.label}
        </span>
        <span id={`${id}-line`} className="block text-sm text-muted-foreground">
          {option.line}
        </span>
      </span>
    </>
  )
}

/**
 * One choice from a few, as radio chips (spec M1-02 AC-4) or radio cards with a second line (spec M1-06 AC-3, where
 * the step heading shows the question, so the card legend is for screen readers only).
 */
const ChoiceField = ({ legend, options, inputProps, variant = 'chip' }: ChoiceFieldProps) => (
  <fieldset data-variant={variant} className="group/choice">
    <legend className="text-sm leading-tight font-semibold group-data-[variant=card]/choice:sr-only">{legend}</legend>
    <div className={choiceList({ variant })}>
      {options.map((option) => {
        // A card or list row is named by its first line ("A trip") and described by the second.
        const id = `choice-${inputProps.name ?? legend}-${option.value}`
        const isCard = variant !== 'chip'
        return (
          <label key={option.value} className={choice({ variant })}>
            <input
              type="radio"
              value={option.value}
              aria-labelledby={(isCard && `${id}-label`) || undefined}
              aria-describedby={(isCard && option.line && `${id}-line`) || undefined}
              className={radio({ variant })}
              {...inputProps}
            />
            <ChoiceText option={option} variant={variant} id={id} />
          </label>
        )
      })}
    </div>
  </fieldset>
)

export default ChoiceField
