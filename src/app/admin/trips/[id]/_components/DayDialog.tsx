'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, Plus, X } from 'lucide-react'
import type { FormEvent } from 'react'
import { Controller, type FieldErrors, useFieldArray, useForm, type UseFormReturn } from 'react-hook-form'

import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { PickerDialogContent } from '@/app/admin/_components/GalleryPicker/PickerHost'
import { Input } from '@/app/_components/ui/input'
import TicksField from '@/app/admin/trips/_components/TicksField'
import { type DayDraft, daySchema, type DayValues, MAX_STOPS, MEAL_OPTIONS } from '@/lib/trip-content'
import LabelText from '@/app/_components/shared/form/LabelText'
import RichTextField from '@/app/admin/_components/RichTextField'

type DayDialogProps = {
  /** The day being edited, an empty one for "Add day", or nothing when closed. */
  draft: DayDraft | undefined
  /** The day's number in the list, from 0 or 1 by the Day 0 switch. */
  dayNumber: number
  tripTitle: string
  onDone: (day: DayDraft) => void
  onClose: () => void
}

/** One day's title, details, timed stops, meals, night and travel time (spec M3-07 AC-3, mockup `m3-06` "Day"). */
const DayDialog = ({ draft, ...form }: DayDialogProps) => (
  <Dialog open={draft !== undefined} onOpenChange={(open) => !open && form.onClose()}>
    <PickerDialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-2xl">
      {draft && <DayForm draft={draft} {...form} />}
    </PickerDialogContent>
  </Dialog>
)

const StopError = ({ id, message }: { id: string; message?: string }) => {
  if (!message) return null
  return (
    <p id={id} className="flex items-start gap-2 text-sm text-destructive">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  )
}

type StopsProps = { form: UseFormReturn<DayValues>; errors: FieldErrors<DayValues> }

/** Up to 15 timed stops, each a Pakistan time and what happens then; they need not be in order. */
const Stops = ({ form, errors }: StopsProps) => {
  const stops = useFieldArray({ control: form.control, name: 'stops' })
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 text-sm leading-tight font-semibold">
        <LabelText text="Timed stops (optional)" />
      </legend>
      <ol className="grid gap-2 empty:hidden">
        {stops.fields.map((field, index) => {
          const number = index + 1
          const problem = errors.stops?.[index]
          const message = problem?.time?.message ?? problem?.label?.message
          return (
            <li
              key={field.id}
              className="grid gap-1 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
            >
              <div className="flex items-center gap-2">
                <Input
                  type="time"
                  aria-label={`Stop ${number} time`}
                  aria-invalid={problem?.time ? true : undefined}
                  className="w-32 shrink-0"
                  {...form.register(`stops.${index}.time`)}
                />
                <Input
                  aria-label={`Stop ${number}`}
                  autoComplete="off"
                  placeholder="For example Pickup in Islamabad"
                  aria-invalid={problem?.label ? true : undefined}
                  className="min-w-0 flex-1"
                  {...form.register(`stops.${index}.label`)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove stop ${number}`}
                  className="text-destructive"
                  onClick={() => stops.remove(index)}
                >
                  <X aria-hidden="true" />
                </Button>
              </div>
              <StopError id={`stop-${index}-error`} message={message} />
            </li>
          )
        })}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={stops.fields.length >= MAX_STOPS}
          onClick={() => stops.append({ time: '', label: '' })}
        >
          <Plus aria-hidden="true" />
          Add a stop
        </Button>
        <p className="text-sm text-muted-foreground">
          {`${stops.fields.length} of ${MAX_STOPS} · Pakistan time; they need not be in order`}
        </p>
      </div>
    </fieldset>
  )
}

const DayForm = ({ draft, dayNumber, tripTitle, onDone, onClose }: DayDialogProps & { draft: DayDraft }) => {
  const { key, ...values } = draft
  const form = useForm<DayValues>({ resolver: zodResolver(daySchema), defaultValues: values })
  const { errors } = form.formState

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.stopPropagation()
    void form.handleSubmit((day) => onDone({ ...day, key }))(event)
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">{`Day ${dayNumber}: ${draft.title || 'New day'}`}</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">{tripTitle}</DialogDescription>
      </div>
      <TextField
        label="Title"
        required
        autoComplete="off"
        placeholder="For example Islamabad to Naran"
        error={errors.title?.message}
        {...form.register('title')}
      />
      <Controller
        control={form.control}
        name="details"
        render={({ field }) => (
          <RichTextField
            photoKind="trip"
            label="Details"
            required
            maxLength={5000}
            value={field.value}
            onChange={field.onChange}
            error={errors.details?.message}
          />
        )}
      />
      <Stops form={form} errors={errors} />
      <Controller
        control={form.control}
        name="meals"
        render={({ field }) => (
          <TicksField
            legend="Meals included (optional)"
            hint="The meals in the price on this day."
            required={false}
            options={MEAL_OPTIONS}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Night in (optional)"
          autoComplete="off"
          placeholder="For example Naran"
          error={errors.overnightPlace?.message}
          {...form.register('overnightPlace')}
        />
        <TextField
          label="Travel time (optional)"
          autoComplete="off"
          placeholder="For example About 7 hours"
          error={errors.travelTime?.message}
          {...form.register('travelTime')}
        />
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <p className="mr-auto text-sm text-muted-foreground">
          The itinerary is saved as a whole with “Save itinerary”.
        </p>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Done</Button>
      </div>
    </form>
  )
}

export default DayDialog
