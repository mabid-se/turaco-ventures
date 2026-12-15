import { CircleAlert } from 'lucide-react'
import { type ReactNode, useId } from 'react'

import LabelText from '@/app/_components/shared/form/LabelText'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/app/_components/ui/field'

export type FieldFrameProps = {
  label: string
  description?: string
  /** The message to show under the control; any value marks the control invalid. */
  error?: string
  required?: boolean
  /** Use the control's own id when one is given (for example from a test or an anchor link). */
  id?: string
  /** Something to show on the label's row, for example a "Forgot password?" link (spec M2-01). */
  labelAside?: ReactNode
  /** Keeps the label for screen readers only, where the place already says what the field is (spec M4-08). */
  hideLabel?: boolean
}

/** ARIA wiring handed to the control inside the frame. */
export type FieldControlProps = {
  id: string
  'aria-describedby'?: string
  'aria-invalid'?: true
  'aria-required'?: true
}

type Props = FieldFrameProps & { children: (control: FieldControlProps) => ReactNode }

/**
 * Label, description and error around one form control (spec M0-05 AC-9). The control gets its id and the
 * aria-describedby, aria-invalid and aria-required attributes from here, so every field is announced the same way.
 */
const FieldFrame = ({ label, description, error, required, id, labelAside, hideLabel, children }: Props) => {
  const generated = useId()
  const controlId = id ?? generated
  const descriptionId = `${controlId}-description`
  const errorId = `${controlId}-error`
  const describedBy = [description && descriptionId, error && errorId].filter(Boolean).join(' ')

  return (
    <Field data-invalid={Boolean(error)}>
      <div className="flex items-center justify-between gap-3">
        <FieldLabel htmlFor={controlId} data-hidden={hideLabel} className="data-[hidden=true]:sr-only">
          <LabelText text={label} />
          {required && (
            <span aria-hidden="true" className="text-destructive">
              *
            </span>
          )}
        </FieldLabel>
        {labelAside}
      </div>
      {children({
        id: controlId,
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : undefined,
        'aria-required': required || undefined,
      })}
      {description && <FieldDescription id={descriptionId}>{description}</FieldDescription>}
      <FieldError id={errorId}>
        {error && (
          <>
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error}
          </>
        )}
      </FieldError>
    </Field>
  )
}

export default FieldFrame
