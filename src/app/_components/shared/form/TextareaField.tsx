import FieldFrame, { type FieldFrameProps } from '@/app/_components/shared/form/FieldFrame'
import { Textarea } from '@/app/_components/ui/textarea'
import type { ComponentProps } from 'react'

type TextareaFieldProps = FieldFrameProps & Omit<ComponentProps<'textarea'>, 'id' | 'required'>

/** Multi-line input with label, description and inline error (spec M0-05 AC-9). */
const TextareaField = ({ label, description, error, required, id, ...textareaProps }: TextareaFieldProps) => (
  <FieldFrame label={label} description={description} error={error} required={required} id={id}>
    {(control) => <Textarea {...textareaProps} {...control} />}
  </FieldFrame>
)

export default TextareaField
