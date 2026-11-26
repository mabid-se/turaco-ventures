'use client'

import PreferredContactField from '@/app/(public)/_components/PreferredContactField'
import TurnstileWidget from '@/app/(public)/_components/TurnstileWidget'
import PhoneField from '@/app/_components/shared/form/PhoneField'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import type { Turnstile } from '@/hooks/use-turnstile'
import { PHONE_COUNTRY_CODES } from '@/lib/constants'
import type { UseFormRegisterReturn } from 'react-hook-form'

type DetailsName = 'name' | 'country' | 'otherCode' | 'phoneNumber' | 'preferredContact' | 'email' | 'notes' | 'website'

export type QuoteDetailsFieldsProps = {
  /** `(name) => form.register(name)` of a form with these fields. */
  register: (name: DetailsName) => UseFormRegisterReturn
  errors: Partial<Record<DetailsName | 'city' | 'turnstileToken', { message?: string }>>
  /** The chosen country code value; "other" shows the typed code. */
  country: string
  /** Sets the country code in the caller's form (the searchable dropdown, spec M2-13). */
  onCountryChange: (value: string) => void
  turnstile: Turnstile
  /**
   * `() => register('city')`: shows "Your city (optional)" (M1-06 AC-7; off in the dialogs). A function, so the field
   * registers in page order and an error focus goes to the first invalid field from the top.
   */
  city?: () => UseFormRegisterReturn
  phoneHint: string
  notesPlaceholder: string
}

/**
 * The visitor's details (spec M1-05 AC-9, M1-06 AC-7): the contact form's fields (M1-02), the honeypot and the security
 * check, as cells of the caller's two-column grid.
 */
const QuoteDetailsFields = (props: QuoteDetailsFieldsProps) => {
  const { register, errors, country, turnstile, city } = props
  const otherCode =
    country === 'other' ? { error: errors.otherCode?.message, inputProps: register('otherCode') } : undefined

  return (
    <>
      <div className="col-span-2 sm:col-span-1">
        <TextField label="Your name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      </div>
      <div className="col-span-2 sm:col-span-1">
        <PhoneField
          label="Phone"
          description={props.phoneHint}
          error={errors.phoneNumber?.message}
          options={PHONE_COUNTRY_CODES}
          country={{ value: country, onChange: props.onCountryChange }}
          numberProps={{ placeholder: '300 1234567', ...register('phoneNumber') }}
          otherCode={otherCode}
        />
      </div>
      <div className="col-span-2">
        <PreferredContactField inputProps={register('preferredContact')} />
      </div>
      <div className="col-span-2 sm:col-span-1">
        <TextField
          label="Email (optional)"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
      </div>
      {city && (
        <div className="col-span-2 sm:col-span-1">
          <TextField
            label="Your city (optional)"
            autoComplete="address-level2"
            error={errors.city?.message}
            {...city()}
          />
        </div>
      )}
      <div className="col-span-2">
        <TextareaField
          label="Notes (optional)"
          rows={3}
          placeholder={props.notesPlaceholder}
          error={errors.notes?.message}
          {...register('notes')}
        />
      </div>
      {/* Honeypot (spec M1-02 AC-9): hidden from people and screen readers, sent as it is. */}
      <div hidden aria-hidden="true">
        <label>
          Leave this empty
          <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
        </label>
      </div>
      <div className="col-span-2">
        <TurnstileWidget turnstile={turnstile} error={errors.turnstileToken?.message} />
      </div>
    </>
  )
}

export default QuoteDetailsFields
