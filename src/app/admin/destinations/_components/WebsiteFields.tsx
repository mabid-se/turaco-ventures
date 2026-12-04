'use client'

import type { ComponentProps } from 'react'
import { Controller } from 'react-hook-form'

import TextField from '@/app/_components/shared/form/TextField'
import LocationField from '@/app/admin/_components/LocationField'
import type { DestinationForm } from '@/hooks/use-destination-form'

/** A heading between groups of fields (mockup `m3-03`: About, Season and tips, Map location, On the website). */
export const SectionTitle = ({ children }: { children: string }) => (
  <div className="border-t pt-5 first:border-t-0 first:pt-0 sm:col-span-2">
    <h3 className="font-sans text-base font-semibold">{children}</h3>
  </div>
)

type SwitchCardProps = Omit<ComponentProps<'input'>, 'type' | 'role'> & { label: string; hint: string }

/** A labelled on/off switch in a card (mockup `m3-03` "On the website"); native, so `register` works directly. */
const SwitchCard = ({ label, hint, id, ...inputProps }: SwitchCardProps & { id: string }) => (
  <label
    htmlFor={id}
    className="flex min-h-11 cursor-pointer items-start justify-between gap-4 rounded-xl border p-4 transition-colors hover:bg-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/35"
  >
    <span className="min-w-0">
      <span id={`${id}-label`} className="block font-semibold">
        {label}
      </span>
      <span id={`${id}-hint`} className="mt-0.5 block text-sm text-muted-foreground">
        {hint}
      </span>
    </span>
    <input
      {...inputProps}
      id={id}
      type="checkbox"
      role="switch"
      aria-labelledby={`${id}-label`}
      aria-describedby={`${id}-hint`}
      className="peer sr-only"
    />
    <span
      aria-hidden="true"
      className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-input transition-colors duration-150 peer-checked:bg-inverse after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-card after:shadow-sm after:transition-transform after:duration-150 peer-checked:after:translate-x-5 motion-reduce:transition-none motion-reduce:after:transition-none"
    />
  </label>
)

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
