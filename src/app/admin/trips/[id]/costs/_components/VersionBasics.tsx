'use client'

import TextField from '@/app/_components/shared/form/TextField'
import type { TripCostForm } from '@/hooks/use-trip-cost-form'

import { CountField, RupeesField } from './CostFields'

const COUNTS = [
  ['days', 'Days'],
  ['payingGuests', 'Paying guests'],
  ['staff', 'Staff'],
  ['vehicles', 'Vehicles'],
  ['kmPerLitre', 'Km a litre'],
] as const

/** The version's name, days, people, vehicles and petrol (spec M9-01 AC-3, Form rules). */
const VersionBasics = ({ cost: { form, errorOf } }: { cost: TripCostForm }) => (
  <section
    aria-labelledby="version-basics"
    className="rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6"
  >
    <h2 id="version-basics" className="font-sans text-lg font-semibold">
      The trip
    </h2>
    <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
      <div className="col-span-2 sm:col-span-3">
        <TextField
          label="Version name"
          placeholder="For example Summer 2027, coaster"
          autoComplete="off"
          maxLength={100}
          error={errorOf('name')}
          {...form.register('name')}
        />
      </div>
      {COUNTS.map(([name, label]) => (
        <CountField key={name} label={label} error={errorOf(name)} {...form.register(name)} />
      ))}
      <RupeesField label="Petrol, a litre" error={errorOf('petrolPrice')} {...form.register('petrolPrice')} />
    </div>
    <p className="mt-4 text-sm text-muted-foreground">
      Staff travel, eat and sleep too, but only paying guests share the cost.
    </p>
  </section>
)

export default VersionBasics
