import { cn } from '@/lib/utils'
import * as React from 'react'

import { Label } from '@/app/_components/ui/label'

// shadcn Field, trimmed to the vertical layout the M0-05 form wrappers use (Field, FieldLabel, FieldDescription,
// FieldError). Fieldsets, horizontal layouts and choice cards come back when a form needs them, rewritten to the
// AGENTS.md styling rules.

function Field({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      role="group"
      data-slot="field"
      className={cn('group/field flex w-full flex-col gap-2 data-[invalid=true]:text-destructive', className)}
      {...props}
    />
  )
}

function FieldLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        'flex w-fit gap-1 text-sm leading-tight font-semibold group-data-[disabled=true]/field:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      data-slot="field-description"
      className={cn('text-sm leading-normal font-normal text-muted-foreground', className)}
      {...props}
    />
  )
}

function FieldError({ className, children, ...props }: React.ComponentProps<'p'>) {
  if (!children) return null
  return (
    <p
      data-slot="field-error"
      className={cn('flex items-start gap-1.5 text-sm font-normal text-destructive', className)}
      {...props}
    >
      {children}
    </p>
  )
}

export { Field, FieldDescription, FieldError, FieldLabel }
