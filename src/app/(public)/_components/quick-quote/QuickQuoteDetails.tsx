'use client'

import PreferredContactField from '@/app/(public)/_components/PreferredContactField'
import { StepAlert } from '@/app/(public)/_components/quick-quote/QuickQuoteSteps'
import TurnstileWidget from '@/app/(public)/_components/TurnstileWidget'
import PhoneField from '@/app/_components/shared/form/PhoneField'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import FormAlert from '@/app/_components/shared/FormAlert'
import type { QuickQuoteState } from '@/hooks/use-quick-quote'
import { useWatch } from 'react-hook-form'

type StepProps = { quote: QuickQuoteState }

const GRID = 'grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2'

/** Step 3, "About you" (AC-4): name, phone on WhatsApp, and an optional email. */
export const AboutStep = ({ quote }: StepProps) => {
  const { form } = quote
  const { errors } = form.formState
  const country = useWatch({ control: form.control, name: 'country' })
  return (
    <>
      <StepAlert quote={quote} />
      <div className={GRID}>
        <TextField
          label="Your name"
          required
          autoComplete="name"
          error={errors.name?.message}
          {...form.register('name')}
        />
        <PhoneField
          label="Phone (WhatsApp)"
          required
          description="Pakistani or international number."
          error={errors.phoneNumber?.message}
          country={{ value: country, onChange: (value) => form.setValue('country', value, { shouldDirty: true }) }}
          numberProps={{ placeholder: '300 1234567', ...form.register('phoneNumber') }}
        />
        <div className="sm:col-span-2">
          <TextField
            label="Email (optional)"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...form.register('email')}
          />
        </div>
      </div>
    </>
  )
}

/** Step 4, "How we reach you" (AC-4): city and WhatsApp or call (both required), a note, the spam check. */
export const ReachStep = ({ quote }: StepProps) => {
  const { form, turnstile } = quote
  const { errors } = form.formState
  return (
    <>
      {turnstile.mode === 'unavailable' && (
        <FormAlert withWhatsApp className="mb-5">
          The form is not available right now. Send your request on
        </FormAlert>
      )}
      <StepAlert quote={quote} />
      {quote.notice === 'rate-limited' && (
        <FormAlert withWhatsApp className="mb-5">
          You have sent several requests in the last hour. Please try again later, or send your request on
        </FormAlert>
      )}
      <div className="grid gap-5">
        <TextField
          label="Your city"
          required
          autoComplete="address-level2"
          description="Where you live, so we can plan the pickup."
          error={errors.city?.message}
          {...form.register('city')}
        />
        <PreferredContactField
          required
          error={errors.preferredContact?.message}
          inputProps={form.register('preferredContact')}
        />
        <TextareaField
          label="Note (optional)"
          rows={3}
          placeholder="Budget, special requests, anything we should know"
          error={errors.notes?.message}
          {...form.register('notes')}
        />
        {/* Honeypot (spec M1-02 AC-9): hidden from people and screen readers, sent as it is. */}
        <div hidden aria-hidden="true">
          <label>
            Leave this empty
            <input type="text" tabIndex={-1} autoComplete="off" {...form.register('website')} />
          </label>
        </div>
        <TurnstileWidget turnstile={turnstile} error={errors.turnstileToken?.message} />
      </div>
    </>
  )
}
