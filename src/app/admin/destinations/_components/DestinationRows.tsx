'use client'

import { Archive, Pencil } from 'lucide-react'
import Link from 'next/link'
import { type ReactNode, useMemo } from 'react'

import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { ContentRowsArgs } from '@/app/admin/_components/ContentList/ContentResults'
import { DESTINATIONS_PAGE_LINK } from '@/lib/auth'
import { REGION_NAMES } from '@/lib/constants'
import { addedByLine } from '@/lib/content-list'
import type { DestinationRow } from '@/lib/destinations'
import { formatDate } from '@/lib/format/formatDate'

const pageOf = (destination: DestinationRow) => `${DESTINATIONS_PAGE_LINK}/${destination.slug}`
const webAddress = (destination: DestinationRow) => `/destinations/${destination.slug}`
const archivedOn = (destination: DestinationRow) =>
  destination.archivedAt ? `Archived ${formatDate(destination.archivedAt)}` : 'Archived'

/** The name as a link to its page, with the web address under it. */
const NameCell = ({ destination }: { destination: DestinationRow }) => (
  <span className="grid gap-0.5">
    <Link href={pageOf(destination)} className="font-semibold hover:underline hover:underline-offset-4">
      {destination.name}
    </Link>
    <span className="text-xs text-muted-foreground">{webAddress(destination)}</span>
    <span className="text-xs text-muted-foreground">{addedByLine(destination.createdBy)}</span>
  </span>
)

const StatusBadges = ({ destination }: { destination: DestinationRow }) => (
  <span className="flex flex-wrap gap-1.5">
    {destination.isPublished && <Badge variant="success">Published</Badge>}
    {!destination.isPublished && <Badge variant="outline">Draft</Badge>}
    {destination.isFeatured && <Badge variant="info">Featured</Badge>}
  </span>
)

type ActionsProps = { destination: DestinationRow; onArchive: (destination: DestinationRow) => void }

/** "Open and edit" and "Archive", for the super admin and operations (spec M3-03 AC-1, AC-12). */
const Actions = ({ destination, onArchive }: ActionsProps) => (
  <span className="flex justify-end gap-1">
    <Button asChild variant="ghost" size="icon">
      <Link href={pageOf(destination)} aria-label={`Open and edit ${destination.name}`} title="Open and edit">
        <Pencil aria-hidden="true" />
      </Link>
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Archive ${destination.name}`}
      aria-haspopup="dialog"
      title="Archive"
      onClick={() => onArchive(destination)}
    >
      <Archive aria-hidden="true" />
    </Button>
  </span>
)

type DestinationRowsProps = ContentRowsArgs<DestinationRow> & {
  canEdit: boolean
  onArchive: (destination: DestinationRow) => void
}

const ACTIVE: DataTableColumn<DestinationRow>[] = [
  { id: 'destination', header: 'Destination', cell: (row) => <NameCell destination={row} /> },
  { id: 'region', header: 'Region', cell: (row) => REGION_NAMES[row.region] },
  { id: 'status', header: 'Status', cell: (row) => <StatusBadges destination={row} /> },
  { id: 'order', header: 'Order', cell: (row) => row.sortOrder },
  { id: 'changed', header: 'Changed', cell: (row) => formatDate(row.updatedAt) },
]

const ARCHIVED: DataTableColumn<DestinationRow>[] = [
  { id: 'destination', header: 'Destination', cell: (row) => row.name },
  { id: 'region', header: 'Region', cell: (row) => REGION_NAMES[row.region] },
  { id: 'archived', header: 'Archived', cell: archivedOn },
  { id: 'address', header: 'Web address', cell: (row) => `${webAddress(row)} stays reserved` },
]

/**
 * The tab's rows (spec M3-03 AC-1, AC-3, mockup `m3-07`): a table from 1024 px, cards below it. Archived rows have
 * no actions and keep their web address reserved.
 */
const DestinationRows = ({ rows, archived, isLoading, isRefreshing, canEdit, onArchive }: DestinationRowsProps) => {
  const columns = useMemo(() => {
    if (archived) return ARCHIVED
    if (!canEdit) return ACTIVE
    const actions = (row: DestinationRow) => <Actions destination={row} onArchive={onArchive} />
    return [...ACTIVE, { id: 'actions', header: 'Actions', hideHeader: true, align: 'end' as const, cell: actions }]
  }, [archived, canEdit, onArchive])
  const caption = archived ? 'Archived destinations' : 'Destinations'

  return (
    <>
      <div className="hidden lg:block">
        <DataTable
          caption={caption}
          columns={columns}
          rows={rows}
          getRowId={(row) => row.id}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          empty={{ title: '', description: '' }}
        />
      </div>
      <Cards label={caption} rows={rows} isLoading={isLoading} isRefreshing={isRefreshing}>
        {(row) => <CardBody destination={row} archived={archived} canEdit={canEdit} onArchive={onArchive} />}
      </Cards>
    </>
  )
}

type CardBodyProps = ActionsProps & { archived: boolean; canEdit: boolean }

const CardBody = ({ destination, archived, canEdit, onArchive }: CardBodyProps) => {
  const region = REGION_NAMES[destination.region]
  if (archived) {
    return (
      <span className="text-sm text-muted-foreground">
        {[region, archivedOn(destination), `${webAddress(destination)} stays reserved`].join(' · ')}
      </span>
    )
  }
  return (
    <>
      <span className="text-sm text-muted-foreground">
        {region} · order {destination.sortOrder}
      </span>
      <StatusBadges destination={destination} />
      {canEdit && <Actions destination={destination} onArchive={onArchive} />}
    </>
  )
}

type CardsProps = Omit<ContentRowsArgs<DestinationRow>, 'archived'> & {
  label: string
  children: (row: DestinationRow) => ReactNode
}

/** The rows as cards below 1024 px. */
const Cards = ({ label, rows, isLoading, isRefreshing, children }: CardsProps) => {
  if (isLoading) {
    return (
      <ul aria-label={label} aria-busy="true" className="divide-y lg:hidden">
        {[1, 2, 3, 4].map((card) => (
          <li key={card} className="grid gap-2 px-4 py-4">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-64 max-w-full" />
          </li>
        ))}
      </ul>
    )
  }
  return (
    <ul aria-label={label} aria-busy={isRefreshing || undefined} className="divide-y aria-busy:opacity-60 lg:hidden">
      {rows.map((row) => (
        <li
          key={row.id}
          className="grid gap-2 px-4 py-4 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
        >
          <span className="font-semibold">{row.name}</span>
          {children(row)}
        </li>
      ))}
    </ul>
  )
}

export default DestinationRows
