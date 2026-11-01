import type { ComponentProps } from 'react'

import { Input } from '@/app/_components/ui/input'

import { FieldFrame, type FieldFrameProps } from './FieldFrame'

type TextFieldProps = FieldFrameProps & Omit<ComponentProps<'input'>, 'id' | 'required'>

/** Text input with label, description and inline error (spec M0-05 AC-9). Spread `register('name')` into it. */
export function TextField({ label, description, error, required, id, ...inputProps }: TextFieldProps) {
  return (
    <FieldFrame label={label} description={description} error={error} required={required} id={id}>
      {(control) => <Input {...inputProps} {...control} />}
    </FieldFrame>
  )
}
