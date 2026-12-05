'use client'

import { Archive, Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { Button } from '@/app/_components/ui/button'
import RateDialog from '@/app/admin/_components/RateDialog'
import type { RateSave } from '@/hooks/use-rate-form'
import { useArchiveVehicleRate, useSaveVehicleRate } from '@/hooks/use-vehicles'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { formatPKR } from '@/lib/format/formatPKR'
import { pricedAs, rateLine, rateValidity } from '@/lib/rates'
import { dayRateSavedLine, seatsText, type VehicleDetail, type VehicleRate } from '@/lib/vehicles'

type DayRatesProps = {
  vehicle: VehicleDetail
  /** The super admin and operations add, change and archive; every other staff role only reads (spec M3-05 AC-9). */
  canEdit: boolean
  /** Only the super admin sees and sets cost prices (decision 30). */
  showCost: boolean
}

/** Which dialog is open: a rate (none for "Add day rate"), or a rate's archive. */
type Editing = { kind: 'rate'; rate?: VehicleRate } | { kind: 'archive'; rate: VehicleRate }

/** "6 passengers · Karim Prado Skardu (TVN-003)" under the rate dialog's title (mockup `m3-05`). */
const dialogLine = (vehicle: VehicleDetail) =>
  [seatsText(vehicle.capacity), vehicle.vendor && `${vehicle.vendor.name} (${vehicle.vendor.code})`]
    .filter(Boolean)
    .join(' · ')

/**
 * The Day rates card (spec M3-05 AC-6, AC-7, mockup `m3-05`): each rate a day, when it is valid, its season and, for
 * the super admin, its cost. Each rate saves on its own through the shared rate dialog.
 */
const DayRates = ({ vehicle, canEdit, showCost }: DayRatesProps) => {
  const [editing, setEditing] = useState<Editing | null>(null)
  const close = () => setEditing(null)
  const rating = editing?.kind === 'rate' ? editing : null
  const rateSave = useDayRateSave(vehicle.id, rating?.rate)

  return (
    <div className="grid gap-4">
      <p className="text-sm text-muted-foreground">
        The price of the vehicle with its driver for one day. Each rate saves on its own. A rate without dates is always
        valid; a dated rate wins on its days.
      </p>
      {showCost && <p className="text-sm text-muted-foreground">Only you see the cost price.</p>}
      {vehicle.rates.length === 0 && (
        <p className="rounded-md border border-dashed px-3.5 py-3 text-sm text-muted-foreground">
          No day rate yet. Quotations and the website use a vehicle only once it has a rate.
        </p>
      )}
      <ul aria-label={`Day rates for ${vehicle.name}`} className="divide-y rounded-xl border px-4 empty:hidden">
        {vehicle.rates.map((rate) => (
          <RateRow
            key={rate.id}
            rate={rate}
            canEdit={canEdit}
            showCost={showCost}
            onEdit={() => setEditing({ kind: 'rate', rate })}
            onArchive={() => setEditing({ kind: 'archive', rate })}
          />
        ))}
      </ul>
      {canEdit && (
        <>
          <div>
            <Button type="button" variant="outline" aria-haspopup="dialog" onClick={() => setEditing({ kind: 'rate' })}>
              <Plus aria-hidden="true" />
              Add day rate
            </Button>
          </div>
          <RateDialog
            open={rating !== null}
            title={`Day rate for ${vehicle.name}`}
            line={dialogLine(vehicle)}
            unit="day"
            priceHint="In PKR. What the customer pays for the vehicle and driver for one day."
            showCost={showCost}
            rate={rating?.rate && { ...rating.rate, price: rating.rate.pricePerDay }}
            save={rateSave}
            onClose={close}
          />
          <ArchiveRateDialog
            vehicleId={vehicle.id}
            rate={editing?.kind === 'archive' ? editing.rate : null}
            onClose={close}
          />
        </>
      )}
    </div>
  )
}

type RateRowProps = Pick<DayRatesProps, 'canEdit' | 'showCost'> & {
  rate: VehicleRate
  onEdit: () => void
  onArchive: () => void
}

/** One rate: "PKR 18,000 a day", then "Always · cost PKR 14,000". */
const RateRow = ({ rate, canEdit, showCost, onEdit, onArchive }: RateRowProps) => {
  const price = formatPKR(rate.pricePerDay)
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <p className="font-semibold tabular-nums">
          {price} <span className="font-normal text-muted-foreground">a day</span>
        </p>
        <p className="text-sm text-muted-foreground">{rateLine(rate, showCost)}</p>
      </div>
      {canEdit && (
        <span className="inline-flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-haspopup="dialog"
            aria-label={`Change the ${price} rate`}
            onClick={onEdit}
          >
            <Pencil aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-haspopup="dialog"
            aria-label={`Archive the ${price} rate`}
            className="text-destructive"
            onClick={onArchive}
          >
            <Archive aria-hidden="true" />
          </Button>
        </span>
      )}
    </li>
  )
}

type ArchiveRateDialogProps = { vehicleId: string; rate: VehicleRate | null; onClose: () => void }

/** A rate's Archive with the mockup's words (spec M3-05 AC-7): a confirm first; the row leaves the card. */
const ArchiveRateDialog = ({ vehicleId, rate, onClose }: ArchiveRateDialogProps) => {
  const archive = useArchiveVehicleRate(vehicleId)
  if (!rate) return null
  const validity = rateValidity(rate)
  const when = rate.validFrom ? validity : validity.toLowerCase()
  const fallback = rate.validFrom ? 'The vehicle falls back to its always-valid rate on those days. ' : ''

  const confirm = () =>
    archive.mutate(rate.id, {
      onSuccess: () => {
        toast.success('Rate archived')
        onClose()
      },
    })
  const openChange = (next: boolean) => {
    if (next) return
    archive.reset()
    onClose()
  }

  return (
    <ConfirmDialog
      open
      onOpenChange={openChange}
      title="Archive this rate?"
      description={`${formatPKR(rate.pricePerDay)} a day, ${when}.`}
      cancelLabel="Keep rate"
      confirmLabel="Archive"
      pendingLabel="Archiving"
      destructive
      isPending={archive.isPending}
      error={vendorFailureOf(archive.error) ?? undefined}
      onConfirm={confirm}
    >
      {fallback}Archived rates cannot be restored yet.
    </ConfirmDialog>
  )
}

/** Saves a day rate with the API's `pricePerDay`, and toasts "Rate saved" (spec M3-05 AC-7). */
function useDayRateSave(vehicleId: string, rate: VehicleRate | undefined): RateSave {
  const save = useSaveVehicleRate(vehicleId)
  return {
    isPending: save.isPending,
    error: save.error,
    reset: save.reset,
    send: (body, onSaved) =>
      save.mutate(
        { rateId: rate?.id, body: pricedAs('pricePerDay', body) },
        {
          onSuccess: (saved) => {
            toast.success('Rate saved', { description: dayRateSavedLine(saved) })
            onSaved()
          },
        },
      ),
  }
}

export default DayRates
