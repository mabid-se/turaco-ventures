'use client'

import { Pencil, Plus, Tag } from 'lucide-react'
import { useState } from 'react'

import MoneyText from '@/app/_components/shared/MoneyText'
import { Button } from '@/app/_components/ui/button'
import type { TripCosts } from '@/lib/trip-costs'

import CompanyPricesForm from './CompanyPricesForm'

type PriceList = TripCosts['companyPrices']

const NoCompanies = ({ onAdd }: { onAdd: () => void }) => (
  <div className="flex flex-col items-center px-6 py-12 text-center">
    <span className="grid size-14 place-items-center rounded-full bg-secondary text-secondary-foreground">
      <Tag aria-hidden="true" />
    </span>
    <h3 className="mt-5 font-sans text-lg font-semibold">No prices from other companies yet</h3>
    <p className="mt-2 max-w-md text-muted-foreground">Add what others ask for this trip to compare it with yours.</p>
    <Button type="button" variant="outline" className="mt-6" onClick={onAdd}>
      <Plus aria-hidden="true" />
      Add company
    </Button>
  </div>
)

const Companies = ({ list }: { list: PriceList }) => (
  <div className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
    <ul aria-label="Other companies" className="divide-y">
      {list.data.map(({ name, price, city, note }, index) => (
        <li key={`${name}-${index}`} className="flex items-start justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="font-semibold wrap-anywhere">{name}</p>
            {(city ?? note) && (
              <p className="text-sm wrap-anywhere text-muted-foreground">{[city, note].filter(Boolean).join(' · ')}</p>
            )}
          </div>
          <MoneyText amount={price} className="shrink-0 font-semibold" />
        </li>
      ))}
    </ul>
    <p className="flex items-baseline justify-between gap-4 rounded-b-2xl border-t bg-muted px-4 py-3.5 sm:px-6">
      <span className="font-semibold">Average</span>
      <MoneyText amount={list.average} className="font-heading text-h3" />
    </p>
  </div>
)

/** What other companies ask for the trip (spec M9-01 AC-9): the list with the API's average, or its form. */
const CompanyPrices = ({ tripId, list }: { tripId: string; list: PriceList }) => {
  const [isEditing, setIsEditing] = useState(false)
  const isEmpty = list.data.length === 0
  const edit = () => setIsEditing(true)

  return (
    <section
      aria-labelledby="company-prices"
      className="mt-8 rounded-2xl border bg-card text-card-foreground shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4 sm:px-6">
        <div>
          <h2 id="company-prices" className="font-sans text-lg font-semibold">
            Other companies&apos; prices
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            What others ask for this trip, a person. Only you see it.
          </p>
        </div>
        {!isEditing && !isEmpty && (
          <Button type="button" variant="outline" onClick={edit}>
            <Pencil aria-hidden="true" />
            Edit list
          </Button>
        )}
      </div>
      {isEditing && <CompanyPricesForm tripId={tripId} companies={list.data} onClose={() => setIsEditing(false)} />}
      {!isEditing && isEmpty && <NoCompanies onAdd={edit} />}
      {!isEditing && !isEmpty && <Companies list={list} />}
    </section>
  )
}

export default CompanyPrices
