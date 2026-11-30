'use client'

import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import CityField from '@/app/_components/shared/form/CityField'
import DateField from '@/app/_components/shared/form/DateField'
import PhoneField from '@/app/_components/shared/form/PhoneField'
import TextField from '@/app/_components/shared/form/TextField'
import { WhatsAppIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Button } from '@/app/_components/ui/button'
import { OTHER_CITY, PHONE_COUNTRY_CODES } from '@/lib/constants'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import type { ProfileFormInput } from '@/lib/profile'
import { Phone, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Controller, type UseFormReturn, useWatch } from 'react-hook-form'

type ProfileForm = UseFormReturn<ProfileFormInput>
type PhoneNames = { country: 'country' | 'secondCountry' | 'emergencyCountry' } & {
  otherCode: 'otherCode' | 'secondOtherCode' | 'emergencyOtherCode'
  phoneNumber: 'phoneNumber' | 'secondPhoneNumber' | 'emergencyPhoneNumber'
}

const CONTACT_OPTIONS = [
  { value: 'whatsapp', label: 'WhatsApp', icon: <WhatsAppIcon className="size-4 text-whatsapp" /> },
  { value: 'call', label: 'Call', icon: <Phone className="size-4" aria-hidden="true" /> },
]

/** The earliest date of birth (API M2-14: from 1900) and the month the calendar opens on while empty (spec M2-07). */
const FIRST_BIRTH_DATE = '1900-01-01'
const OPENING_BIRTH_MONTH = '2000-01-01'

/** One part of the form: the mockup's h3 heading and line, as a fieldset so its fields are grouped by name. */
const Part = ({ title, line, children }: { title: string; line?: string; children: ReactNode }) => (
  <fieldset className="grid gap-5 border-t pt-5 first:border-t-0 first:pt-0">
    <legend className="float-left w-full font-sans text-base font-semibold">{title}</legend>
    {line && <p className="-mt-4 text-sm text-muted-foreground">{line}</p>}
    {children}
  </fieldset>
)

type PhonePartProps = { form: ProfileForm; label: string; names: PhoneNames; description?: string }

/** A phone with its country code; "Other countries" asks for the code (shared PhoneField). */
const ProfilePhone = ({ form, label, names, description }: PhonePartProps) => {
  const { register, control, formState } = form
  const country = useWatch({ control, name: names.country })
  const otherCode =
    country === 'other'
      ? { error: formState.errors[names.otherCode]?.message, inputProps: register(names.otherCode) }
      : undefined
  return (
    <Controller
      control={control}
      name={names.country}
      render={({ field }) => (
        <PhoneField
          label={label}
          description={description}
          error={formState.errors[names.phoneNumber]?.message}
          options={PHONE_COUNTRY_CODES}
          country={field}
          numberProps={{ placeholder: '300 1234567', ...register(names.phoneNumber) }}
          otherCode={otherCode}
        />
      )}
    />
  )
}

/** "Remove phone" while there is a phone, otherwise the hint to add one (spec M2-07 AC-5). */
const RemovePhone = ({ form }: { form: ProfileForm }) => {
  const phone = useWatch({ control: form.control, name: 'phoneNumber' })
  if (!phone) {
    return <p className="text-sm text-muted-foreground">No phone yet. Add one so we can reach you on WhatsApp.</p>
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="justify-self-start"
      onClick={() => form.setValue('phoneNumber', '', { shouldDirty: true })}
    >
      <Trash2 aria-hidden="true" />
      Remove phone
    </Button>
  )
}

/** City with "Other city" and its "Which city?" box (shared CityField, no trip-start hint). */
const ProfileCity = ({ form }: { form: ProfileForm }) => {
  const { register, control, formState } = form
  const city = useWatch({ control, name: 'city' })
  const otherCity =
    city === OTHER_CITY ? { inputProps: register('otherCity'), error: formState.errors.otherCity?.message } : undefined
  return (
    <Controller
      control={control}
      name="city"
      render={({ field }) => (
        <CityField
          label="City"
          description={null}
          error={formState.errors.city?.message}
          value={field.value}
          onChange={field.onChange}
          ref={field.ref}
          otherCity={otherCity}
        />
      )}
    />
  )
}

/** Date of birth from 1900 to today, with month and year dropdowns and "Clear" (spec M2-07 AC-5). */
const BirthDate = ({ form }: { form: ProfileForm }) => (
  <Controller
    control={form.control}
    name="dateOfBirth"
    render={({ field, fieldState }) => (
      <DateField
        label="Date of birth"
        value={field.value}
        onChange={field.onChange}
        ref={field.ref}
        error={fieldState.error?.message}
        min={FIRST_BIRTH_DATE}
        max={pakistanToday()}
        month={OPENING_BIRTH_MONTH}
        pickYear
        labelAside={
          field.value && (
            <button
              type="button"
              aria-label="Clear date of birth"
              className="text-sm font-semibold text-primary underline underline-offset-4 hover:no-underline"
              onClick={() => field.onChange('')}
            >
              Clear
            </button>
          )
        }
      />
    )}
  />
)

/** The "Your details" fields in the mockup's three parts: Contact, About you, Emergency contact (spec M2-07 UI states). */
const DetailsFields = ({ form }: { form: ProfileForm }) => {
  const { register, formState } = form
  return (
    <>
      <Part title="Contact">
        <TextField label="Name" autoComplete="name" error={formState.errors.name?.message} {...register('name')} />
        <div className="grid gap-2">
          <ProfilePhone
            form={form}
            label="Phone"
            names={{ country: 'country', otherCode: 'otherCode', phoneNumber: 'phoneNumber' }}
          />
          <RemovePhone form={form} />
        </div>
        <ProfilePhone
          form={form}
          label="Second phone (optional)"
          description="For example a family member who travels with you."
          names={{ country: 'secondCountry', otherCode: 'secondOtherCode', phoneNumber: 'secondPhoneNumber' }}
        />
        <ChoiceField legend="Preferred contact" options={CONTACT_OPTIONS} inputProps={register('preferredContact')} />
      </Part>
      <Part title="About you" line="Only you and our team see these.">
        <div className="grid gap-5 sm:grid-cols-2">
          <ProfileCity form={form} />
          <BirthDate form={form} />
        </div>
      </Part>
      <Part title="Emergency contact" line="Someone we call if something happens on a trip.">
        <TextField
          label="Name"
          placeholder="For example your brother or a friend"
          error={formState.errors.emergencyName?.message}
          {...register('emergencyName')}
        />
        <ProfilePhone
          form={form}
          label="Phone"
          names={{ country: 'emergencyCountry', otherCode: 'emergencyOtherCode', phoneNumber: 'emergencyPhoneNumber' }}
        />
      </Part>
    </>
  )
}

export default DetailsFields
