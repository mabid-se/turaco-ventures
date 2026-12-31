'use client'

import { CircleAlert, LoaderCircle, Pencil } from 'lucide-react'

import MoneyText from '@/app/_components/shared/MoneyText'
import { Button } from '@/app/_components/ui/button'
import type { ResultsState, TripCostForm } from '@/hooks/use-trip-cost-form'
import type { TripCost } from '@/lib/trip-costs'

import CityResult, { CostWarnings } from './CityResult'
import UsePrice from './UsePrice'

type CostResultsProps = { cost: TripCostForm; version?: TripCost; tripPrice: number; onUsed: () => void }

const NOTES: Record<Exclude<ResultsState, 'ready'>, { icon: typeof Pencil; text: string }> = {
  updating: { icon: LoaderCircle, text: 'Updating the results' },
  unfinished: { icon: Pencil, text: 'Fill in every field to update the results.' },
  invalid: { icon: CircleAlert, text: 'Fix the marked fields to update the results.' },
  failed: { icon: CircleAlert, text: 'We could not update the results.' },
}

/** Why the results are not the newest ones (AC-4, Error behavior). */
const ResultsNote = ({ state, retry }: { state: Exclude<ResultsState, 'ready'>; retry: () => void }) => {
  const { icon: Icon, text } = NOTES[state]
  return (
    <div
      data-state={state}
      className="group/note mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground data-[state=failed]:text-destructive data-[state=invalid]:text-destructive"
    >
      <Icon
        aria-hidden="true"
        className="size-4 shrink-0 group-data-[state=updating]/note:animate-spin motion-reduce:animate-none"
      />
      {text}
      {state === 'failed' && (
        <Button type="button" variant="outline" size="sm" onClick={retry}>
          Try again
        </Button>
      )}
    </div>
  )
}

/**
 * The results beside the form (spec M9-01 AC-4, AC-5): total, warnings and each city's figures, all from the API. The
 * last ones stay, dimmed, until the next answer.
 */
const CostResults = ({ cost, version, tripPrice, onUsed }: CostResultsProps) => {
  const { priced, state, retry } = cost.results
  const showsNote = state !== 'ready' && (priced !== null || state === 'failed' || state === 'updating')
  return (
    <section
      aria-labelledby="cost-results"
      className="min-w-0 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm xl:sticky xl:top-20"
    >
      <h2 id="cost-results" className="font-sans text-lg font-semibold">
        Results
      </h2>
      <div role="status">{showsNote && <ResultsNote state={state} retry={retry} />}</div>
      {!priced && (
        <p className="mt-4 rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">
          The cost, and the profit from each city, show here once every field is filled in.
        </p>
      )}
      {priced && (
        <div
          data-results={state}
          className="mt-4 grid gap-4 opacity-60 transition-opacity data-[results=ready]:opacity-100 motion-reduce:transition-none"
        >
          <dl className="grid gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-sm text-muted-foreground">Total cost</dt>
              <dd className="font-heading text-h3">
                <MoneyText amount={priced.totalCost} />
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-sm text-muted-foreground">Shared by</dt>
              <dd className="font-semibold">{priced.sharedBy}</dd>
            </div>
          </dl>
          <CostWarnings warnings={priced.warnings} />
          {priced.cities.map((city, index) => (
            <CityResult key={`${city.city}-${index}`} city={city} showsExtra className="border-t pt-4">
              <UsePrice
                version={version}
                city={city}
                tripPrice={tripPrice}
                isChanged={cost.isChanged}
                onUsed={onUsed}
              />
            </CityResult>
          ))}
        </div>
      )}
    </section>
  )
}

export default CostResults
