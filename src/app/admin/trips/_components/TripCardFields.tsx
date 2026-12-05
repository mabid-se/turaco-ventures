'use client'

import { Controller } from 'react-hook-form'

import LinesField from '@/app/_components/shared/form/LinesField'
import TextField from '@/app/_components/shared/form/TextField'
import SwitchCard, { SectionTitle } from '@/app/admin/_components/FormPage/SwitchCard'
import type { TripForm } from '@/hooks/use-trip-form'

/** What the trip card adds, the highlights, and how the trip shows on the website (spec M3-06 AC-4, mockup `m3-06`). */
const TripCardFields = ({ form }: { form: TripForm }) => {
  const { register, control, formState } = form
  const { errors } = formState

  return (
    <>
      <SectionTitle>On the trip card</SectionTitle>
      <TextField
        label="Schedule label (optional)"
        placeholder="For example Every Thursday"
        autoComplete="off"
        error={errors.scheduleLabel?.message}
        {...register('scheduleLabel')}
      />
      <TextField
        label="Best season (optional)"
        placeholder="For example May–Sep"
        autoComplete="off"
        error={errors.bestSeason?.message}
        {...register('bestSeason')}
      />
      <div className="sm:col-span-2">
        <TextField
          label="Card note (optional)"
          placeholder="For example Custom groups of 10 or more"
          autoComplete="off"
          error={errors.cardNote?.message}
          {...register('cardNote')}
        />
      </div>
      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="highlights"
          render={({ field }) => (
            <LinesField
              legend="Highlights (optional)"
              hint="Up to 10, in the order shown on the page."
              addLabel="Add a highlight"
              placeholder="For example Jeep ride to Saif-ul-Malook Lake"
              max={10}
              value={field.value}
              onChange={field.onChange}
              errors={field.value.map((_, index) => errors.highlights?.[index]?.message)}
            />
          )}
        />
      </div>
      <SectionTitle>On the website</SectionTitle>
      <div className="grid gap-3 sm:col-span-2 sm:grid-cols-3">
        <SwitchCard
          id="trip-published"
          label="Published"
          hint="Shown on the website within a minute."
          {...register('isPublished')}
        />
        <SwitchCard id="trip-featured" label="Featured" hint="Shown on the home page." {...register('isFeatured')} />
        <SwitchCard
          id="trip-price-public"
          label="Show price publicly"
          hint="Off: “Price on request”."
          {...register('isPricePublic')}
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

export default TripCardFields
