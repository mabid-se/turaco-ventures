'use client'

import { Plus } from 'lucide-react'

import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import type { TripCostForm } from '@/hooks/use-trip-cost-form'
import { MAX_COST_CITIES } from '@/lib/trip-costs'

import { CountField, RemoveRow, RupeesField } from './CostFields'

const CityRow = ({ cost, index }: { cost: TripCostForm; index: number }) => {
  const { form, errorOf, values } = cost
  const name = values.cities[index]?.city.trim() ?? ''
  return (
    <li className="px-4 py-4 sm:px-6">
      <div role="group" aria-label={name || 'New city'} className="lg:flex lg:items-start lg:gap-3">
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-3 gap-y-4 lg:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <TextField
              label="City"
              autoComplete="off"
              maxLength={60}
              error={errorOf(`cities.${index}.city`)}
              {...form.register(`cities.${index}.city`)}
            />
          </div>
          <CountField
            label="Extra km"
            error={errorOf(`cities.${index}.extraKm`)}
            {...form.register(`cities.${index}.extraKm`)}
          />
          <RupeesField
            label="Extra amount"
            error={errorOf(`cities.${index}.extraAmount`)}
            {...form.register(`cities.${index}.extraAmount`)}
          />
          <div className="col-span-2 sm:col-span-1">
            <RupeesField
              label="Selling price (optional)"
              error={errorOf(`cities.${index}.sellingPrice`)}
              {...form.register(`cities.${index}.sellingPrice`)}
            />
          </div>
        </div>
        <RemoveRow name={name || 'the new city'} onRemove={() => cost.removeCity(index)} />
      </div>
    </li>
  )
}

/** The departure cities with their extra cost and selling price (spec M9-01 AC-3); the app never suggests a price. */
const CostCities = ({ cost }: { cost: TripCostForm }) => (
  <section aria-labelledby="cost-cities" className="rounded-2xl border bg-card text-card-foreground shadow-sm">
    <div className="px-4 pt-4 sm:px-6 sm:pt-6">
      <h2 id="cost-cities" className="font-sans text-lg font-semibold">
        Departure cities and selling prices
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Extra km are counted as fuel. The selling price is for one person, and you decide it.
      </p>
    </div>
    <ul aria-label="Departure cities" className="mt-2 divide-y border-b">
      {cost.cities.map((city, index) => (
        <CityRow key={city.rowId} cost={cost} index={index} />
      ))}
    </ul>
    <div className="p-4 sm:px-6">
      <Button type="button" variant="outline" disabled={cost.cities.length >= MAX_COST_CITIES} onClick={cost.addCity}>
        <Plus aria-hidden="true" />
        Add city
      </Button>
    </div>
  </section>
)

export default CostCities
