'use client'

import { Archive, CircleCheck, Copy, Ellipsis, Pencil } from 'lucide-react'
import { useId } from 'react'
import { toast } from 'sonner'

import MoneyText from '@/app/_components/shared/MoneyText'
import { Button } from '@/app/_components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu'
import { useCopyTripCost } from '@/hooks/use-trip-costs'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { formatDate } from '@/lib/format/formatDate'
import { formatPKR } from '@/lib/format/formatPKR'
import { versionLine } from '@/lib/trip-cost-results'
import type { TripCost } from '@/lib/trip-costs'

import CityResult, { CostWarnings } from './CityResult'
import UsePrice from './UsePrice'

type VersionCardProps = { version: TripCost; tripPrice: number; onEdit: () => void; onArchive: () => void }

type MenuProps = Pick<VersionCardProps, 'version' | 'onArchive'>

const VersionMenu = ({ version, onArchive }: MenuProps) => {
  const copy = useCopyTripCost(version.tripId)
  const copyVersion = () =>
    copy.mutate(version.id, {
      onSuccess: (copied) => toast.success('Version copied', { description: copied.name }),
      onError: (error) =>
        toast.error('We could not copy the version', { description: vendorFailureOf(error) ?? undefined }),
    })

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={copy.isPending}
          aria-label={`More actions for ${version.name}`}
          className="-mt-2 -mr-2 shrink-0"
        >
          <Ellipsis aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onSelect={copyVersion} className="min-h-11">
          <Copy aria-hidden="true" />
          Copy
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={onArchive} className="min-h-11">
          <Archive aria-hidden="true" />
          Archive
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** One saved version (spec M9-01 AC-2, AC-6 to AC-8, mockup `m9-01`): total, warnings and the figures of each city. */
const VersionCard = ({ version, tripPrice, onEdit, onArchive }: VersionCardProps) => {
  const id = useId()
  return (
    <li
      aria-labelledby={id}
      className="flex min-w-0 flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 id={id} className="font-sans text-lg font-semibold wrap-anywhere">
            {version.name}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">{versionLine(version)}</p>
        </div>
        <VersionMenu version={version} onArchive={onArchive} />
      </div>
      <p className="flex items-baseline justify-between gap-3">
        <span className="text-sm text-muted-foreground">Total cost</span>
        <MoneyText amount={version.totalCost} className="font-heading text-h3" />
      </p>
      <CostWarnings warnings={version.warnings} />
      {version.cities.map((city) => (
        <CityResult key={city.id} city={city} headingLevel="h4" className="rounded-xl bg-muted p-4">
          <UsePrice version={version} city={city} tripPrice={tripPrice} />
        </CityResult>
      ))}
      {version.usedPrice !== null && version.usedPriceAt && (
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
          {`${formatPKR(version.usedPrice)} was used as the trip price on ${formatDate(version.usedPriceAt)}`}
        </p>
      )}
      <Button type="button" variant="secondary" className="mt-auto" onClick={onEdit}>
        <Pencil aria-hidden="true" />
        Edit
      </Button>
    </li>
  )
}

export default VersionCard
