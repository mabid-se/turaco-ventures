'use client'

import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import { Controller, useWatch } from 'react-hook-form'

import FormAlert from '@/app/_components/shared/FormAlert'
import DateField from '@/app/_components/shared/form/DateField'
import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { type RateSave, useRateForm } from '@/hooks/use-rate-form'
import type { RateUnit, SavedRate } from '@/lib/rates'

type RateDialogProps = {
  open: boolean
  /** "Rate for Deluxe double", "Day rate for Toyota Prado". */
  title: string
  /** The line under the title, such as "Karim Hotel Skardu · up to 2 guests". */
  line: string
  unit: RateUnit
  /** The hint under the price, such as "In PKR. What the customer pays for one room for one night." */
  priceHint: string
  /** Only the super admin sees and sets the cost price (decision 30). */
  showCost: boolean
  /** The rate to change, its price under `price`; none for "Add". */
  rate?: SavedRate & { price: number }
  save: RateSave
  onClose: () => void
}

/**
 * The rate dialog of hotels and vehicles (spec M3-04 AC-8, M3-05 AC-7, mockups `m3-04` and `m3-05`): the price, the
 * cost price for the super admin, optional dates and a season label. Each rate saves on its own.
 */
const RateDialog = ({ open, save, onClose, ...form }: RateDialogProps) => {
  const close = () => {
    save.reset()
    onClose()
  }
  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-lg">
        {open && <RateForm {...form} save={save} onClose={close} />}
      </DialogContent>
    </Dialog>
  )
}

const RateForm = ({ title, line, unit, priceHint, showCost, rate, save, onClose }: Omit<RateDialogProps, 'open'>) => {
  const edit = useRateForm({ unit, rate, showCost, save, onSaved: onClose })
  const { register, control, formState } = edit.form
  const { errors } = formState
  const from = useWatch({ control, name: 'validFrom' })
  const [datesOpen, setDatesOpen] = useState(Boolean(rate?.validFrom))
  const datesId = useId()
  const showDates = datesOpen || Boolean(errors.validFrom || errors.validTo)

  return (
    <form noValidate onSubmit={edit.submit} className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">{title}</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">{line}</DialogDescription>
      </div>
      <TextField
        label={`Price per ${unit}`}
        required
        inputMode="numeric"
        autoComplete="off"
        placeholder="PKR"
        description={priceHint}
        error={errors.price?.message}
        {...register('price')}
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
      {edit.failure && <FormAlert>{edit.failure}</FormAlert>}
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
