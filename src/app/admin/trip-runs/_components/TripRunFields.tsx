'use client'

import { Controller, useWatch } from 'react-hook-form'

import DateField from '@/app/_components/shared/form/DateField'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import type { TripRunForm } from '@/hooks/use-trip-run-form'

type TripRunFieldsProps = {
  form: TripRunForm
  /** "Customer name", "Group name" for a departure, "Customer or group name" from scratch (mockup `m6-01`). */
  customerLabel?: string
  /** The hint under the start date, such as "From the quotation; the end follows the trip, Day 0 included." */
  startHint?: string
}

/** A trip run's details (spec M6-01 AC-5, AC-8): New trip run and the Edit dialog share them, with the API's limits. */
const TripRunFields = ({ form, customerLabel = 'Customer name', startHint }: TripRunFieldsProps) => {
  const { register, control, formState } = form
  const { errors } = formState
  const [startDate, notes] = useWatch({ control, name: ['startDate', 'notes'] })

  return (
    <>
      <TextField
        label="Title"
        required
        autoComplete="off"
        description="3 to 120 characters."
        error={errors.title?.message}
        {...register('title')}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Controller
          control={control}
          name="startDate"
          render={({ field }) => (
            <DateField
              label="Start date"
              required
              value={field.value}
              onChange={field.onChange}
              ref={field.ref}
              description={startHint}
              error={errors.startDate?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="endDate"
          render={({ field }) => (
            <DateField
              label="End date"
              required
              value={field.value}
              onChange={field.onChange}
              ref={field.ref}
              min={startDate || undefined}
              description="Not before the start date."
              error={errors.endDate?.message}
            />
          )}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label={customerLabel}
          required
          autoComplete="off"
          description="2 to 120 characters."
          error={errors.customerName?.message}
          {...register('customerName')}
        />
        <TextField
          label="People"
          required
          inputMode="numeric"
          autoComplete="off"
          description="1 to 500."
          error={errors.peopleCount?.message}
          {...register('peopleCount')}
        />
      </div>
      <TextareaField
        label="Notes (optional)"
        rows={3}
        description={`${notes.length.toLocaleString('en-US')} / 1,000`}
        error={errors.notes?.message}
        {...register('notes')}
      />
    </>
  )
}

export default TripRunFields
