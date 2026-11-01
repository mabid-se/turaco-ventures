import type { ComponentProps } from 'react'

import { Textarea } from '@/app/_components/ui/textarea'

import { FieldFrame, type FieldFrameProps } from './FieldFrame'

type TextareaFieldProps = FieldFrameProps & Omit<ComponentProps<'textarea'>, 'id' | 'required'>

/** Multi-line input with label, description and inline error (spec M0-05 AC-9). */
export function TextareaField({ label, description, error, required, id, ...textareaProps }: TextareaFieldProps) {
  return (
    <FieldFrame label={label} description={description} error={error} required={required} id={id}>
      {(control) => <Textarea {...textareaProps} {...control} />}
    </FieldFrame>
  )
}
