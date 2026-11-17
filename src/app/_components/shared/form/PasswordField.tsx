'use client'

import FieldFrame, { type FieldFrameProps } from '@/app/_components/shared/form/FieldFrame'
import { Button } from '@/app/_components/ui/button'
import { Input } from '@/app/_components/ui/input'
import { Eye, EyeOff } from 'lucide-react'
import { type ComponentProps, useState } from 'react'

// What the field shows for each toggle state (one lookup instead of ternaries in the JSX).
const SHOWN = {
  true: { type: 'text', toggleLabel: 'Hide password' },
  false: { type: 'password', toggleLabel: 'Show password' },
} as const

type PasswordFieldProps = FieldFrameProps & Omit<ComponentProps<'input'>, 'id' | 'required' | 'type'>

/**
 * Password input with a show or hide toggle (spec M2-01 AC-10, mockups m2-01 to m2-06): the button is a toggle with
 * aria-pressed and a label that says what it does, and it flips the input type. Spread `register('password')` into it.
 */
const PasswordField = ({ label, description, error, required, id, labelAside, ...inputProps }: PasswordFieldProps) => {
  const [isShown, setShown] = useState(false)
  const { type, toggleLabel } = SHOWN[`${isShown}`]

  return (
    <FieldFrame
      label={label}
      description={description}
      error={error}
      required={required}
      id={id}
      labelAside={labelAside}
    >
      {(control) => (
        <div className="relative">
          <Input {...inputProps} {...control} type={type} className="pr-12" />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-controls={control.id}
            aria-pressed={isShown}
            aria-label={toggleLabel}
            onClick={() => setShown((shown) => !shown)}
            className="group/pw absolute inset-y-0 right-0"
          >
            <Eye aria-hidden="true" className="group-aria-pressed/pw:hidden" />
            <EyeOff aria-hidden="true" className="hidden group-aria-pressed/pw:block" />
          </Button>
        </div>
      )}
    </FieldFrame>
  )
}

export default PasswordField
