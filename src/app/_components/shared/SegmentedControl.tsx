import type { ReactNode } from 'react'

export type SegmentedOption<Value extends string> = { value: Value; label: string; icon?: ReactNode }

type SegmentedControlProps<Value extends string> = {
  /** Names the group for screen readers ("View", "Status"). */
  label: string
  options: readonly SegmentedOption<Value>[]
  /** The pressed option; null presses none. */
  value: Value | null
  onChange: (value: Value) => void
}

/** A row of pill buttons, one pressed (spec M4-01 AC-1, AC-12; mockup `ui-tabs-list`): the views and status views. */
const SegmentedControl = <Value extends string>({ label, options, value, onChange }: SegmentedControlProps<Value>) => (
  <div
    role="group"
    aria-label={label}
    className="inline-flex max-w-full scrollbar-none gap-1 overflow-x-auto rounded-full bg-muted p-1"
  >
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm motion-reduce:transition-none"
      >
        {option.icon}
        {option.label}
      </button>
    ))}
  </div>
)

export default SegmentedControl
