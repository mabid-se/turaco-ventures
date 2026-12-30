'use client'

import { ArrowLeft, LoaderCircle } from 'lucide-react'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import FormAlert from '@/app/_components/shared/FormAlert'
import MoneyText from '@/app/_components/shared/MoneyText'
import { Button } from '@/app/_components/ui/button'
import { useLeaveGuard } from '@/hooks/use-leave-guard'
import { type TripCostForm, useTripCostForm } from '@/hooks/use-trip-cost-form'
import { formatPKR } from '@/lib/format/formatPKR'
import { daysLine } from '@/lib/trip-cost-results'
import type { TripCost, TripCosts, VersionInput } from '@/lib/trip-costs'

import CostCities from './CostCities'
import CostLines from './CostLines'
import CostResults from './CostResults'
import VersionBasics from './VersionBasics'
import ViewTitle from './ViewTitle'

type VersionFormProps = {
  costs: TripCosts
  version?: TripCost
  start: () => VersionInput
  hasMoved: boolean
  onClose: () => void
}

/** What the bar says instead of the figures, which stand beside the form on a wide screen. */
const savedLine = ({ isNew, isChanged }: TripCostForm) => {
  if (isNew) return 'Nothing is saved yet'
  return isChanged ? 'You have unsaved changes' : 'Everything is saved'
}

/** Below 1280 px the results are under the form, so the bar keeps the cost a person in view. */
const BarFigures = ({ priced }: { priced: TripCostForm['results']['priced'] }) => {
  if (!priced) return <p className="text-sm text-muted-foreground xl:hidden">No results yet</p>
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-1 xl:hidden">
      {priced.cities.map((city, index) => (
        <div key={`${city.city}-${index}`}>
          <dt className="text-xs text-muted-foreground">{`${city.city}, cost a person`}</dt>
          <dd className="font-semibold">
            <MoneyText amount={city.costPerPerson} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

const SaveBar = ({ cost, onCancel }: { cost: TripCostForm; onCancel: () => void }) => (
  <div className="sticky bottom-4 z-20 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4 text-card-foreground shadow-lg">
    <BarFigures priced={cost.results.priced} />
    <p className="hidden text-sm text-muted-foreground xl:block">{savedLine(cost)}</p>
    <div className="flex w-full gap-2 sm:w-auto">
      <Button type="button" variant="ghost" disabled={cost.isSaving} className="flex-1 sm:flex-none" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" disabled={cost.isSaving} aria-busy={cost.isSaving} className="flex-1 sm:flex-none">
        {cost.isSaving && <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
        {(cost.isSaving && 'Saving') || 'Save version'}
      </Button>
    </div>
  </div>
)

/** A version's page (spec M9-01 AC-3 to AC-6, mockup `m9-01`): the form, the results beside it and one Save. */
const VersionForm = ({ costs, version, start, hasMoved, onClose }: VersionFormProps) => {
  const cost = useTripCostForm({ tripId: costs.tripId, version, start, onSaved: onClose })
  const leaving = useLeaveGuard(cost.isChanged, onClose)
  const tripLine = `${costs.tripTitle} · ${daysLine(costs.tripDays)}`

  return (
    <div className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <button
        type="button"
        onClick={leaving.ask}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Costs
      </button>
      <header className="mt-2">
        <ViewTitle hasMoved={hasMoved}>{version ? 'Edit version' : 'New version'}</ViewTitle>
        <p className="mt-2 text-muted-foreground">
          {(version && `${tripLine} · Trip price now ${formatPKR(costs.tripPrice)}`) ||
            `${tripLine} · Starts empty. To start from older numbers, copy a version instead.`}
        </p>
      </header>
      {cost.isMarked && <FormAlert className="mt-6">Check the marked fields. Nothing was saved.</FormAlert>}
      <form noValidate onSubmit={cost.submit} className="mt-6">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-end-88 xl:items-start">
          <fieldset
            disabled={cost.isSaving}
            aria-label="Version"
            className="grid min-w-0 grid-cols-1 gap-6 transition-opacity disabled:opacity-60"
          >
            <VersionBasics cost={cost} />
            <CostLines cost={cost} />
            <CostCities cost={cost} />
          </fieldset>
          <CostResults cost={cost} version={version} tripPrice={costs.tripPrice} onUsed={onClose} />
        </div>
        <SaveBar cost={cost} onCancel={leaving.ask} />
      </form>
      <ConfirmDialog
        open={leaving.isAsking}
        onOpenChange={leaving.stay}
        title="Leave without saving?"
        description="Your changes to this version will be lost."
        cancelLabel="Keep editing"
        confirmLabel="Leave"
        destructive
        onConfirm={leaving.confirm}
      />
    </div>
  )
}

export default VersionForm
