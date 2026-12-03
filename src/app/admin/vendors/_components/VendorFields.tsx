'use client'

import PhoneField from '@/app/_components/shared/form/PhoneField'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import { PHONE_COUNTRY_CODES } from '@/lib/constants'
import type { VendorFormInput } from '@/lib/vendor-form'
import { VENDOR_TYPE_LABELS } from '@/lib/vendors'
import { Check, CircleAlert } from 'lucide-react'
import { Controller, type UseFormReturn, useWatch } from 'react-hook-form'

type VendorForm = UseFormReturn<VendorFormInput>
type PhoneNames = { country: 'country' | 'secondCountry' } & {
  otherCode: 'otherCode' | 'secondOtherCode'
  phoneNumber: 'phoneNumber' | 'secondPhoneNumber'
}

const TYPE_OPTIONS = Object.entries(VENDOR_TYPE_LABELS)

/** The types as chips that tick on and off (mockup `m3-02`); native checkboxes, so `register('types')` gives a list. */
const TypesField = ({ form }: { form: VendorForm }) => {
  const error = form.formState.errors.types?.message
  return (
    <fieldset aria-describedby="vendor-types-hint vendor-types-error" className="grid gap-2">
      <legend className="mb-2 text-sm leading-tight font-semibold">
        Types{' '}
        <span aria-hidden="true" className="text-destructive">
          *
        </span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {TYPE_OPTIONS.map(([value, label]) => (
          <label
            key={value}
            className="group/chip inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-input px-4 text-sm font-semibold transition hover:bg-accent active:scale-95 has-checked:border-transparent has-checked:bg-secondary has-checked:text-secondary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/35 motion-reduce:transition-none"
          >
            <input type="checkbox" value={value} className="sr-only" {...form.register('types')} />
            <Check aria-hidden="true" className="hidden size-4 group-has-checked/chip:block" />
            {label}
          </label>
        ))}
      </div>
      <p id="vendor-types-hint" className="text-sm text-muted-foreground">
        Pick every kind of business this vendor runs. One owner with a hotel and jeeps can be one vendor, or one vendor
        per business.
      </p>
      <p id="vendor-types-error" className="flex items-start gap-2 text-sm text-destructive empty:hidden">
        {error && (
          <>
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {error}
          </>
        )}
      </p>
    </fieldset>
  )
}

type VendorPhoneProps = { form: VendorForm; label: string; names: PhoneNames; required?: boolean; description: string }

/** A phone with its country code; "Other countries" asks for the code (shared PhoneField). */
const VendorPhone = ({ form, label, names, required, description }: VendorPhoneProps) => {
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
          required={required}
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

/** "38 / 300" under a long text field. */
const useCount = (form: VendorForm, name: 'address' | 'notes', max: string) =>
  `${(useWatch({ control: form.control, name }) ?? '').length} / ${max}`

/** The Details fields of "Add vendor" and "Edit details" (spec M3-02 AC-8, AC-10; mockup `m3-02`). */
const VendorFields = ({ form }: { form: VendorForm }) => {
  const { register, formState } = form
  const { errors } = formState
  const addressCount = useCount(form, 'address', '300')
  const notesCount = useCount(form, 'notes', '2,000')

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <TextField
          label="Name"
          required
          autoComplete="off"
          placeholder="For example Karim Hotel Skardu"
          error={errors.name?.message}
          {...register('name')}
        />
      </div>
      <div className="sm:col-span-2">
        <TypesField form={form} />
      </div>
      <TextField
        label="Contact person (optional)"
        autoComplete="off"
        placeholder="Who we talk to"
        error={errors.contactPerson?.message}
        {...register('contactPerson')}
      />
      <VendorPhone
        form={form}
        label="Phone"
        required
        description="Expected to be on WhatsApp."
        names={{ country: 'country', otherCode: 'otherCode', phoneNumber: 'phoneNumber' }}
      />
      <TextField
        label="Second contact (optional)"
        autoComplete="off"
        placeholder="For example the manager"
        error={errors.secondaryContactName?.message}
        {...register('secondaryContactName')}
      />
      <VendorPhone
        form={form}
        label="Second phone (optional)"
        description="Give both the code and the number, or neither."
        names={{ country: 'secondCountry', otherCode: 'secondOtherCode', phoneNumber: 'secondPhoneNumber' }}
      />
      <TextField
        label="City (optional)"
        autoComplete="off"
        placeholder="For example Skardu"
        error={errors.city?.message}
        {...register('city')}
      />
      <div className="sm:col-span-2">
        <TextareaField
          label="Address (optional)"
          rows={2}
          description={addressCount}
          error={errors.address?.message}
          {...register('address')}
        />
      </div>
      <div className="sm:col-span-2">
        <TextareaField
          label="Notes (optional)"
          rows={4}
          description={notesCount}
          error={errors.notes?.message}
          {...register('notes')}
        />
      </div>
    </div>
  )
}

export default VendorFields
