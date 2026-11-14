'use client'

import PreferredContactField from '@/app/(public)/_components/PreferredContactField'
import TurnstileWidget from '@/app/(public)/_components/TurnstileWidget'
import PhoneField from '@/app/_components/shared/form/PhoneField'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import type { QuoteDialogState } from '@/hooks/use-quote-dialog'
import { PHONE_COUNTRY_CODES } from '@/lib/constants'
import { useWatch } from 'react-hook-form'

/**
 * "Your details" in the quote dialog (spec M1-05 AC-9): the contact form's fields (M1-02), the honeypot and the
 * security check. They stay filled while the visitor is on the page (Decision Q4).
 */
const QuoteDetailsFields = ({ quote }: { quote: QuoteDialogState }) => {
  const {
    register,
    control,
    formState: { errors },
  } = quote.form
  const country = useWatch({ control, name: 'country' })
  const otherCode =
    country === 'other' ? { error: errors.otherCode?.message, inputProps: register('otherCode') } : undefined

  return (
    // The divider is on a wrapper: a fieldset draws its legend into its own top border.
    <div className="mt-6 border-t pt-6">
      <fieldset className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5">
        <legend className="col-span-2 mb-3 text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
          Your details
        </legend>
        <div className="col-span-2 sm:col-span-1">
          <TextField label="Your name" autoComplete="name" error={errors.name?.message} {...register('name')} />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <PhoneField
            label="Phone"
            description="We reply on this number."
            error={errors.phoneNumber?.message}
            options={PHONE_COUNTRY_CODES}
            countryProps={register('country')}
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
        <div className="col-span-2">
          <TextareaField
            label="Notes (optional)"
            rows={3}
            placeholder="Anything we should know"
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
          <TurnstileWidget turnstile={quote.turnstile} error={errors.turnstileToken?.message} />
        </div>
      </fieldset>
    </div>
  )
}

export default QuoteDetailsFields
