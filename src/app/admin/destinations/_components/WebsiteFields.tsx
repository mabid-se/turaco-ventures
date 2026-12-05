'use client'

import { Controller } from 'react-hook-form'

import TextField from '@/app/_components/shared/form/TextField'
import SwitchCard, { SectionTitle } from '@/app/admin/_components/FormPage/SwitchCard'
import LocationField from '@/app/admin/_components/LocationField'
import type { DestinationForm } from '@/hooks/use-destination-form'

/** The map location and how the destination shows on the website (spec M3-03 AC-5, AC-8). */
const WebsiteFields = ({ form }: { form: DestinationForm }) => {
  const { register, control, formState } = form
  const { errors } = formState

  return (
    <>
      <SectionTitle>Map location</SectionTitle>
      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="location"
          render={({ field }) => (
            <LocationField
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={errors.location?.message}
            />
          )}
        />
      </div>
      <SectionTitle>On the website</SectionTitle>
      <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
        <SwitchCard
          id="destination-published"
          label="Published"
          hint="Shown on the website within a minute of saving."
          {...register('isPublished')}
        />
        <SwitchCard
          id="destination-featured"
          label="Featured"
          hint="Shown on the home page and first in the list."
          {...register('isFeatured')}
        />
      </div>
      <TextField
        label="Sort order (optional)"
        type="number"
        inputMode="numeric"
        min={0}
        max={9999}
        placeholder="0"
        autoComplete="off"
        description="Lower numbers show first."
        error={errors.sortOrder?.message}
        {...register('sortOrder')}
      />
    </>
  )
}

export default WebsiteFields
