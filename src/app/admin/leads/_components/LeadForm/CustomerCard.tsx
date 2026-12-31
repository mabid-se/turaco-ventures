'use client'

import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import PhoneField from '@/app/_components/shared/form/PhoneField'
import TextField from '@/app/_components/shared/form/TextField'
import { Phone } from 'lucide-react'
import { Controller } from 'react-hook-form'

import { type FieldsProps, HALF } from './FormParts'

const CONTACT_OPTIONS = [
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'call', label: 'Call', icon: <Phone className="size-4" aria-hidden="true" /> },
]

/** The Customer card (spec M4-02 UI states): name and phone are needed, the rest helps the quote. */
const CustomerCard = ({ fields }: FieldsProps) => {
  const { form } = fields
  const { errors } = form.formState
  return (
    <section aria-labelledby="lead-customer-title" className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <h2 id="lead-customer-title" className="font-sans text-base font-semibold">
        Customer
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Name and phone are needed; the rest helps the quote.</p>
      <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5">
        <div className={HALF}>
          <TextField label="Name" required autoComplete="off" error={errors.name?.message} {...form.register('name')} />
        </div>
        <div className={HALF}>
          <Controller
            control={form.control}
            name="country"
            render={({ field }) => (
              <PhoneField
                label="Phone"
                required
                description="Pakistani or international number."
                error={errors.phoneNumber?.message}
                country={{ value: field.value, onChange: field.onChange, ref: field.ref }}
                numberProps={{ placeholder: '300 1234567', autoComplete: 'off', ...form.register('phoneNumber') }}
              />
            )}
          />
        </div>
        <div className={HALF}>
          <TextField
            label="Email (optional)"
            type="email"
            autoComplete="off"
            error={errors.email?.message}
            {...form.register('email')}
          />
        </div>
        <div className={HALF}>
          <TextField
            label="City (optional)"
            autoComplete="off"
            error={errors.city?.message}
            {...form.register('city')}
          />
        </div>
        <div className={HALF}>
          <TextField
            label="Profession (optional)"
            description="Printed on the receipt. Fill it in only if the customer agrees."
            autoComplete="off"
            error={errors.profession?.message}
            {...form.register('profession')}
          />
        </div>
        <div className="col-span-2">
          <ChoiceField
            legend="Preferred contact"
            options={CONTACT_OPTIONS}
            inputProps={form.register('preferredContact')}
          />
        </div>
      </div>
    </section>
  )
}

export default CustomerCard
