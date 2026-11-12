'use client'

import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import PhoneField from '@/app/_components/shared/form/PhoneField'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import type { ContactFormInput, ContactFormValues } from '@/hooks/use-contact-form'
import { PHONE_COUNTRY_CODES } from '@/lib/constants'
import { Phone } from 'lucide-react'
import { type UseFormReturn, useWatch } from 'react-hook-form'

const PREFERRED_CONTACT_OPTIONS = [
  { value: 'whatsapp', label: 'WhatsApp', icon: <WhatsAppIcon className="size-4 text-whatsapp" /> },
  { value: 'call', label: 'Call', icon: <Phone className="size-4" aria-hidden="true" /> },
]

type ContactFieldsProps = { form: UseFormReturn<ContactFormInput, unknown, ContactFormValues> }

/** The contact form's fields (spec M1-02 AC-4), laid out as in the m1-10 mockup: two columns from 640 px. */
const ContactFields = ({ form }: ContactFieldsProps) => {
  const {
    register,
    control,
    formState: { errors },
  } = form
  const country = useWatch({ control, name: 'country' })
  const otherCode =
    country === 'other' ? { error: errors.otherCode?.message, inputProps: register('otherCode') } : undefined

  return (
    <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5">
      <div className="col-span-2 sm:col-span-1">
        <TextField label="Your name" required autoComplete="name" error={errors.name?.message} {...register('name')} />
      </div>
      <div className="col-span-2 sm:col-span-1">
        <PhoneField
          label="Phone"
          required
          description="Pakistani or international number. We reply on it."
          error={errors.phoneNumber?.message}
          options={PHONE_COUNTRY_CODES}
          countryProps={register('country')}
          numberProps={{ placeholder: '300 1234567', ...register('phoneNumber') }}
          otherCode={otherCode}
        />
      </div>
      <div className="col-span-2">
        <ChoiceField
          legend="How should we contact you?"
          options={PREFERRED_CONTACT_OPTIONS}
          inputProps={register('preferredContact')}
        />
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
      <div className="col-span-2 sm:col-span-1">
        <TextField
          label="Your city (optional)"
          autoComplete="address-level2"
          error={errors.city?.message}
          {...register('city')}
        />
      </div>
      <div className="col-span-2">
        <TextareaField
          label="Message (optional)"
          rows={5}
          placeholder="Your question, travel dates or group size"
          className="h-32"
          error={errors.message?.message}
          {...register('message')}
        />
      </div>
    </div>
  )
}

export default ContactFields
