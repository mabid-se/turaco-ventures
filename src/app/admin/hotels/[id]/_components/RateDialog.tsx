'use client'

import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import { Controller, useWatch } from 'react-hook-form'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import DateField from '@/app/_components/shared/form/DateField'
import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { useRateForm } from '@/hooks/use-hotel-form'
import { type HotelDetail, type HotelRate, rateSavedLine, type RoomType } from '@/lib/hotels'

type Editing = { roomType: RoomType; rate?: HotelRate }

type RateDialogProps = {
  hotel: HotelDetail
  /** The room type and the rate to change (none for "Add rate"), or nothing when closed. */
  editing: Editing | null
  /** Only the super admin sees and sets the cost price (decision 30). */
  showCost: boolean
  onClose: () => void
}

/** "Rate for Deluxe double" (spec M3-04 AC-8, mockup `m3-04`): price, optional dates, season and cost price. */
const RateDialog = ({ hotel, editing, showCost, onClose }: RateDialogProps) => (
  <Dialog open={editing !== null} onOpenChange={(next) => !next && onClose()}>
    <DialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-lg">
      {editing && <RateForm hotel={hotel} editing={editing} showCost={showCost} onClose={onClose} />}
    </DialogContent>
  </Dialog>
)

const guestsLine = (capacity: number) => `up to ${capacity} ${capacity === 1 ? 'guest' : 'guests'}`

type RateFormProps = Omit<RateDialogProps, 'editing'> & { editing: Editing }

const RateForm = ({ hotel, editing, showCost, onClose }: RateFormProps) => {
  const { roomType, rate } = editing
  const save = useRateForm({
    hotelId: hotel.id,
    roomTypeId: roomType.id,
    rate,
    showCost,
    onSaved: (saved) => {
      toast.success('Rate saved', { description: rateSavedLine(roomType.name, saved) })
      onClose()
    },
  })
  const { register, control, formState } = save.form
  const { errors } = formState
  const from = useWatch({ control, name: 'validFrom' })
  const [datesOpen, setDatesOpen] = useState(Boolean(rate?.validFrom))
  const datesId = useId()
  const showDates = datesOpen || Boolean(errors.validFrom || errors.validTo)

  return (
    <form noValidate onSubmit={save.submit} className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">Rate for {roomType.name}</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
          {hotel.name} · {guestsLine(roomType.capacity)}
        </DialogDescription>
      </div>
      <TextField
        label="Price per night"
        required
        inputMode="numeric"
        autoComplete="off"
        placeholder="PKR"
        description="In PKR. What the customer pays for one room for one night."
        error={errors.pricePerNight?.message}
        {...register('pricePerNight')}
      />
      {showCost && (
        <TextField
          label="Cost price (optional)"
          inputMode="numeric"
          autoComplete="off"
          placeholder="PKR"
          description="In PKR. What the vendor charges. Only the super admin sees it."
          error={errors.costPrice?.message}
          {...register('costPrice')}
        />
      )}
      <div className="grid gap-3">
        <button
          type="button"
          aria-expanded={showDates}
          aria-controls={datesId}
          onClick={() => setDatesOpen((open) => !open)}
          className="group/dates flex min-h-11 w-fit cursor-pointer items-center gap-2 text-sm font-semibold"
        >
          Valid from and to (optional)
          <ChevronDown
            aria-hidden="true"
            className="size-4 transition-transform duration-150 group-aria-expanded/dates:rotate-180 motion-reduce:transition-none"
          />
        </button>
        <div id={datesId} hidden={!showDates} className="grid gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="validFrom"
            render={({ field }) => (
              <DateField
                label="From"
                value={field.value}
                onChange={field.onChange}
                ref={field.ref}
                error={errors.validFrom?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="validTo"
            render={({ field }) => (
              <DateField
                label="To"
                value={field.value}
                onChange={field.onChange}
                ref={field.ref}
                min={from || undefined}
                error={errors.validTo?.message}
              />
            )}
          />
          <p className="text-sm text-muted-foreground sm:col-span-2">
            Leave both dates empty for a rate that is always valid. Both days count.
          </p>
        </div>
      </div>
      <TextField
        label="Season label (optional)"
        autoComplete="off"
        placeholder="For example Summer peak"
        error={errors.seasonLabel?.message}
        {...register('seasonLabel')}
      />
      {save.failure && <FormAlert>{save.failure}</FormAlert>}
      <div className="flex justify-end gap-2 border-t pt-4">
        <Button type="button" variant="ghost" disabled={save.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending} aria-busy={save.isPending || undefined}>
          {save.isPending ? 'Saving' : 'Save rate'}
        </Button>
      </div>
    </form>
  )
}

export default RateDialog
