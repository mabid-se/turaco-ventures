'use client'

import { Trash2 } from 'lucide-react'
import type { ComponentProps } from 'react'

import FieldFrame, { type FieldFrameProps } from '@/app/_components/shared/form/FieldFrame'
import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'

type NumberFieldProps = Pick<FieldFrameProps, 'label' | 'error'> &
  Omit<ComponentProps<'input'>, 'id' | 'required' | 'type'>

/** A whole number (mockup `m9-01`); text, so "1,000" can be typed. */
export const CountField = (props: NumberFieldProps) => <TextField inputMode="numeric" autoComplete="off" {...props} />

/** Whole rupees, with "PKR" in front; "7,500" is read as 7500. */
export const RupeesField = ({ label, error, ...input }: NumberFieldProps) => (
  <FieldFrame label={label} error={error}>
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
          className="h-full min-w-0 flex-1 rounded-r-md bg-transparent px-3 text-right text-base tabular-nums outline-none"
          {...input}
          {...control}
        />
      </div>
    )}
  </FieldFrame>
)

/** A row's Remove: an icon beside the fields on a computer, with its word under them on a smaller screen. */
export const RemoveRow = ({ name, onRemove }: { name: string; onRemove: () => void }) => (
  <div className="mt-2 flex shrink-0 justify-end lg:mt-0 lg:pt-7">
    <Button type="button" variant="ghost" aria-label={`Remove ${name}`} onClick={onRemove}>
      <Trash2 aria-hidden="true" />
      <span className="lg:hidden">Remove</span>
    </Button>
  </div>
)
