'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import ChoiceField from '@/app/_components/shared/form/ChoiceField'
import DateField from '@/app/_components/shared/form/DateField'
import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { useSaveDeparture } from '@/hooks/use-trip-content'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { ApiError } from '@/lib/api'
import { formatCalendarDate, pakistanToday } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'
import {
  departureBody,
  departureClash,
  departureDefaults,
  departureSchema,
  type DepartureValues,
} from '@/lib/trip-content'
import {
  DEPARTURE_STATUS_LABELS,
  departureEndLine,
  type TripDeparture,
  type TripDetail,
  tripTypeAndDays,
} from '@/lib/trips-admin'

type DepartureDialogProps = {
  trip: TripDetail
  open: boolean
  /** The departure to change; none for "Add departure". */
  departure?: TripDeparture
  onClose: () => void
}

const STATUS_OPTIONS = Object.entries(DEPARTURE_STATUS_LABELS).map(([value, label]) => ({ value, label }))
const FIELDS = ['startDate', 'seatsTotal', 'seatsTaken', 'priceOverride', 'status'] as const

/**
 * "Add departure" or a row's change (spec M3-07 AC-8, AC-9, mockup `m3-06` "Departure"): the start date with its end,
 * the seats, an own price and, for a saved departure, its status. Each departure saves on its own.
 */
const DepartureDialog = ({ open, onClose, ...form }: DepartureDialogProps) => (
  <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
    <DialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-lg">
      {open && <DepartureForm {...form} onClose={onClose} />}
    </DialogContent>
  </Dialog>
)

const DepartureForm = ({ trip, departure, onClose }: Omit<DepartureDialogProps, 'open'>) => {
  const [today] = useState(pakistanToday)
  const form = useForm<DepartureValues>({
    resolver: zodResolver(departureSchema(today, departure?.startDate)),
    defaultValues: departureDefaults(departure),
  })
  const { errors, isDirty } = form.formState
  const startDate = useWatch({ control: form.control, name: 'startDate' })
  const save = useSaveDeparture(trip.id)
  const [failure, setFailure] = useState<string | null>(null)

  const submit = form.handleSubmit((values) => {
    setFailure(null)
    const request = departure
      ? { departureId: departure.id, body: departureBody(values, departure) }
      : { body: departureBody(values) }
    save.mutate(request, {
      onSuccess: (saved) => {
        const seats = `${saved.seatsTaken} of ${saved.seatsTotal} seats taken.`
        toast.success('Departure saved', { description: `${formatCalendarDate(saved.startDate)}: ${seats}` })
        onClose()
      },
      onError: (error) => {
        if (error instanceof ApiError && error.status === 409) return setFailure(departureClash(values.startDate))
        const fieldErrors = error instanceof ApiError ? error.fieldErrors : {}
        FIELDS.forEach((field) => fieldErrors[field] && form.setError(field, { message: fieldErrors[field] }))
        setFailure(vendorFailureOf(error))
      },
    })
  })

  return (
    <form noValidate onSubmit={submit} className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">
          {departure ? 'Change departure' : 'Add departure'}
        </DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
          {`${trip.title} · ${tripTypeAndDays(trip)}`}
        </DialogDescription>
      </div>
      <Controller
        control={form.control}
        name="startDate"
        render={({ field }) => (
          <DateField
            label="Start date"
            required
            value={field.value}
            onChange={field.onChange}
            ref={field.ref}
            min={today}
            description={(startDate && departureEndLine(startDate, trip)) || 'Today or a later date.'}
            error={errors.startDate?.message}
          />
        )}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Seats in total"
          required
          inputMode="numeric"
          autoComplete="off"
          error={errors.seatsTotal?.message}
          {...form.register('seatsTotal')}
        />
        <TextField
          label="Seats taken (optional)"
          inputMode="numeric"
          autoComplete="off"
          description="Counted by hand for now."
          error={errors.seatsTaken?.message}
          {...form.register('seatsTaken')}
        />
      </div>
      <TextField
        label="Own price per person (optional)"
        inputMode="numeric"
        autoComplete="off"
        placeholder="PKR"
        description={`Empty: the base price, ${formatPKR(trip.basePrice)}.`}
        error={errors.priceOverride?.message}
        {...form.register('priceOverride')}
      />
      {departure && <ChoiceField legend="Status" options={STATUS_OPTIONS} inputProps={form.register('status')} />}
      {failure && <FormAlert>{failure}</FormAlert>}
      <div className="flex justify-end gap-2 border-t pt-4">
        <Button type="button" variant="ghost" disabled={save.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={(departure && !isDirty) || save.isPending}
          aria-busy={save.isPending || undefined}
        >
          {save.isPending ? 'Saving' : 'Save departure'}
        </Button>
      </div>
    </form>
  )
}

export default DepartureDialog
