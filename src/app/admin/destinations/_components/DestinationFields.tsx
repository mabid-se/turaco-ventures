'use client'

import { Controller, useWatch } from 'react-hook-form'

import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import LinesField from '@/app/_components/shared/form/LinesField'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import { SectionTitle } from '@/app/admin/_components/FormPage/SwitchCard'
import SeasonGrid from '@/app/admin/_components/SeasonGrid'
import RichTextField from '@/app/admin/_components/RichTextField'
import type { DestinationForm } from '@/hooks/use-destination-form'
import { REGION_NAMES } from '@/lib/constants'

import WebsiteFields from './WebsiteFields'

const REGION_OPTIONS = Object.entries(REGION_NAMES).map(([value, label]) => ({ value, label }))

/** The web address after its fixed start, "/destinations/" (mockup `m3-03`). */
const SlugField = ({ form }: { form: DestinationForm }) => (
  <TextField
    label="Web address (optional)"
    placeholder="made-from-the-name"
    autoComplete="off"
    description="Made from the name when left empty. Renaming keeps it; changing it breaks links people already shared."
    error={form.formState.errors.slug?.message}
    {...form.register('slug')}
  />
)

/**
 * The Details fields of "Add destination" and "Edit details" (spec M3-03 AC-4 to AC-8, mockup `m3-03`): About, the
 * best season, travel tips, the map location and how it shows on the website.
 */
const DestinationFields = ({ form }: { form: DestinationForm }) => {
  const { register, control, formState } = form
  const { errors } = formState
  const summary = useWatch({ control, name: 'summary' }) ?? ''

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <SectionTitle>About</SectionTitle>
      <TextField
        label="Name"
        required
        autoComplete="off"
        placeholder="For example Hunza Valley"
        error={errors.name?.message}
        {...register('name')}
      />
      <Controller
        control={control}
        name="region"
        render={({ field }) => (
          <ComboboxField
            label="Region"
            required
            placeholder="Choose one"
            options={REGION_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            ref={field.ref}
            error={errors.region?.message}
          />
        )}
      />
      <SlugField form={form} />
      <div className="hidden sm:block" />
      <div className="sm:col-span-2">
        <TextareaField
          label="Summary"
          required
          rows={2}
          placeholder="One or two lines for the destination card"
          description={`Shown on the destination card. ${summary.length} / 300`}
          error={errors.summary?.message}
          {...register('summary')}
        />
      </div>
      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <RichTextField
              photoKind="destination"
              label="Description"
              required
              description="Shown on the destination page. Pasting from Word or Google Docs keeps headings, lists and tables."
              maxLength={10000}
              value={field.value}
              onChange={field.onChange}
              error={errors.description?.message}
            />
          )}
        />
      </div>
      <SectionTitle>Season and tips</SectionTitle>
      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="seasonMonths"
          render={({ field }) => (
            <SeasonGrid value={field.value} onChange={field.onChange} error={errors.seasonMonths?.message} />
          )}
        />
      </div>
      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="travelTips"
          render={({ field }) => (
            <LinesField
              legend="Travel tips (optional)"
              hint="Up to 20 tips, in the order shown on the page."
              addLabel="Add a tip"
              placeholder="One short tip"
              max={20}
              value={field.value}
              onChange={field.onChange}
              errors={field.value.map((_, index) => errors.travelTips?.[index]?.message)}
            />
          )}
        />
      </div>
      <WebsiteFields form={form} />
    </div>
  )
}

export default DestinationFields
