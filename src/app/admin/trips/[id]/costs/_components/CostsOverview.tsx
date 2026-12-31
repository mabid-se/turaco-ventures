'use client'

import { ArrowLeft, Banknote, Plus } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import EmptyState from '@/app/_components/shared/EmptyState'
import MoneyText from '@/app/_components/shared/MoneyText'
import { Button } from '@/app/_components/ui/button'
import { TRIPS_PAGE_LINK } from '@/lib/auth'
import { daysLine } from '@/lib/trip-cost-results'
import type { TripCost, TripCosts } from '@/lib/trip-costs'

import ArchiveVersionDialog from './ArchiveVersionDialog'
import CompanyPrices from './CompanyPrices'
import VersionCard from './VersionCard'
import ViewTitle from './ViewTitle'

type CostsOverviewProps = { costs: TripCosts; hasMoved: boolean; onOpen: (version: string) => void }

/** The trip's price now, the cost versions as cards and other companies' prices (spec M9-01 AC-1, AC-2, AC-9). */
const CostsOverview = ({ costs, hasMoved, onOpen }: CostsOverviewProps) => {
  const [archiving, setArchiving] = useState<TripCost | null>(null)
  const { tripId, tripTitle, tripDays, tripPrice, versions } = costs
  const hasVersions = versions.length > 0
  const addVersion = (
    <Button type="button" onClick={() => onOpen('new')}>
      <Plus aria-hidden="true" />
      Add version
    </Button>
  )

  return (
    <div className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <Link
        href={`${TRIPS_PAGE_LINK}/${costs.tripSlug}`}
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {tripTitle}
      </Link>
      <header className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <ViewTitle hasMoved={hasMoved}>Trip costs</ViewTitle>
          <p className="mt-2 text-muted-foreground">
            {`${tripTitle} · ${daysLine(tripDays)} · only the super admin sees this page`}
          </p>
        </div>
        {hasVersions && addVersion}
      </header>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">Trip price now, a person</p>
          <p className="mt-1 font-heading text-h2">
            <MoneyText amount={tripPrice} />
          </p>
        </div>
        <p className="max-w-md text-sm text-muted-foreground">
          The website shows this price. Nothing on this page changes it until you press &quot;Use this price&quot;.
        </p>
      </div>
      <h2 className="mt-8 font-sans text-lg font-semibold">
        Cost versions <span className="font-normal text-muted-foreground">newest first</span>
      </h2>
      <div className="mt-4">
        {!hasVersions && (
          <EmptyState
            icon={<Banknote />}
            title="No cost versions yet"
            description="Add one to see what this trip costs a person."
            action={addVersion}
          />
        )}
        {hasVersions && (
          <ul aria-label="Cost versions" className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {versions.map((version) => (
              <VersionCard
                key={version.id}
                version={version}
                tripPrice={tripPrice}
                onEdit={() => onOpen(version.id)}
                onArchive={() => setArchiving(version)}
              />
            ))}
          </ul>
        )}
      </div>
      <CompanyPrices tripId={tripId} list={costs.companyPrices} />
      {archiving && <ArchiveVersionDialog version={archiving} onClose={() => setArchiving(null)} />}
    </div>
  )
}

export default CostsOverview
