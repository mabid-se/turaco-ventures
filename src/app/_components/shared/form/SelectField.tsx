'use client'

import FieldFrame, { type FieldFrameProps } from '@/app/_components/shared/form/FieldFrame'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/_components/ui/select'

export type SelectOption = { value: string; label: string }

type SelectFieldProps = FieldFrameProps & {
  options: readonly SelectOption[]
  /** Controlled value; drive it with react-hook-form's Controller. An empty string shows the placeholder. */
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  name?: string
  disabled?: boolean
}

/** Select with label, description and inline error (spec M0-05 AC-9), built on the shadcn (Radix) Select. */
const SelectField = (props: SelectFieldProps) => {
  const { label, description, error, required, id, options, value, onValueChange, placeholder, name } = props
  return (
    <FieldFrame label={label} description={description} error={error} required={required} id={id}>
      {(control) => (
        <Select value={value} onValueChange={onValueChange} name={name} disabled={props.disabled}>
          <SelectTrigger {...control}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </FieldFrame>
  )
}

export default SelectField
