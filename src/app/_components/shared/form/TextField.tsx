import FieldFrame, { type FieldFrameProps } from '@/app/_components/shared/form/FieldFrame'
import { Input } from '@/app/_components/ui/input'
import type { ComponentProps } from 'react'

type TextFieldProps = FieldFrameProps & Omit<ComponentProps<'input'>, 'id' | 'required'>

/** Text input with label, description and inline error (spec M0-05 AC-9). Spread `register('name')` into it. */
const TextField = ({ label, description, error, required, id, ...inputProps }: TextFieldProps) => (
  <FieldFrame label={label} description={description} error={error} required={required} id={id}>
    {(control) => <Input {...inputProps} {...control} />}
  </FieldFrame>
)

export default TextField
