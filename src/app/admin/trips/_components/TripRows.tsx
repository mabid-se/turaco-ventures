'use client'

import { Archive, Pencil } from 'lucide-react'
import Link from 'next/link'
import { type ReactNode, useMemo } from 'react'

import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { ContentRowsArgs } from '@/app/admin/_components/ContentList/ContentResults'
import { TRIPS_PAGE_LINK } from '@/lib/auth'
import { addedByLine } from '@/lib/content-list'
import { formatDate } from '@/lib/format/formatDate'
import { formatPKR } from '@/lib/format/formatPKR'
import {
  isListCategory,
  nextDepartureText,
  TRIP_CATEGORY_LABELS,
  type TripRow,
  tripTypeAndDays,
} from '@/lib/trips-admin'

const pageOf = (trip: TripRow) => `${TRIPS_PAGE_LINK}/${trip.slug}`
const archivedOn = (trip: TripRow) => (trip.archivedAt ? `Archived ${formatDate(trip.archivedAt)}` : 'Archived')

/** The cover photo, the title as a link to the trip's page, and "Both · 3 days" under it. */
const TitleCell = ({ trip }: { trip: TripRow }) => (
  <span className="flex items-center gap-3">
    {trip.coverImageUrl && (
      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg">
        <RemotePhoto src={trip.coverImageUrl} alt="" sizes="3rem" className="object-cover" />
      </span>
    )}
    <span className="min-w-0">
      <Link href={pageOf(trip)} className="block font-semibold hover:underline hover:underline-offset-4">
        {trip.title}
      </Link>
      <span className="block text-xs text-muted-foreground">{tripTypeAndDays(trip)}</span>
      <span className="block text-xs text-muted-foreground">{addedByLine(trip.createdBy)}</span>
    </span>
  </span>
)

/** The trip's categories; "Custom trip" is for leads only and never shows. */
export const CategoryBadges = ({ categories }: { categories: TripRow['categories'] }) => (
  <span className="flex flex-wrap gap-1.5">
    {categories.filter(isListCategory).map((category) => (
      <Badge key={category} variant="outline">
        {TRIP_CATEGORY_LABELS[category]}
      </Badge>
    ))}
  </span>
)

/** The date, or the muted "None (flexible)" and "None yet" (API M3-10). */
const NextDeparture = ({ trip }: { trip: TripRow }) => (
  <span data-none={!trip.nextDepartureDate || undefined} className="whitespace-nowrap data-none:text-muted-foreground">
    {nextDepartureText(trip)}
  </span>
)

const StatusBadges = ({ trip }: { trip: TripRow }) => (
  <span className="flex flex-wrap gap-1.5">
    {trip.isPublished && <Badge variant="success">Published</Badge>}
    {!trip.isPublished && <Badge variant="outline">Draft</Badge>}
    {trip.isFeatured && <Badge variant="info">Featured</Badge>}
  </span>
)

type ActionsProps = { trip: TripRow; onArchive: (trip: TripRow) => void }

/** "Open and edit" and "Archive", for the super admin and operations (spec M3-06 AC-1, AC-9). */
const Actions = ({ trip, onArchive }: ActionsProps) => (
  <span className="flex justify-end gap-1">
    <Button asChild variant="ghost" size="icon">
      <Link href={pageOf(trip)} aria-label={`Open and edit ${trip.title}`} title="Open and edit">
        <Pencil aria-hidden="true" />
      </Link>
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Archive ${trip.title}`}
      aria-haspopup="dialog"
      title="Archive"
      onClick={() => onArchive(trip)}
    >
      <Archive aria-hidden="true" />
    </Button>
  </span>
)

const ACTIVE: DataTableColumn<TripRow>[] = [
  { id: 'trip', header: 'Trip', cell: (row) => <TitleCell trip={row} /> },
  { id: 'categories', header: 'Categories', cell: (row) => <CategoryBadges categories={row.categories} /> },
  { id: 'price', header: 'Base price', align: 'end', cell: (row) => formatPKR(row.basePrice) },
  { id: 'next', header: 'Next departure', cell: (row) => <NextDeparture trip={row} /> },
  { id: 'status', header: 'Status', cell: (row) => <StatusBadges trip={row} /> },
]

const ARCHIVED: DataTableColumn<TripRow>[] = [
  { id: 'trip', header: 'Trip', cell: (row) => row.title },
  { id: 'type', header: 'Type and days', cell: tripTypeAndDays },
  { id: 'archived', header: 'Archived', cell: archivedOn },
]

type TripRowsProps = ContentRowsArgs<TripRow> & { canEdit: boolean; onArchive: (trip: TripRow) => void }

/** The tab's rows (spec M3-06 AC-1, mockup `m3-07`): a table from 1024 px, cards below it. Archived rows have no actions. */
const TripRows = ({ rows, archived, isLoading, isRefreshing, canEdit, onArchive }: TripRowsProps) => {
  const columns = useMemo(() => {
    if (archived) return ARCHIVED
    if (!canEdit) return ACTIVE
    const actions = (row: TripRow) => <Actions trip={row} onArchive={onArchive} />
    return [...ACTIVE, { id: 'actions', header: 'Actions', hideHeader: true, align: 'end' as const, cell: actions }]
  }, [archived, canEdit, onArchive])
  const caption = archived ? 'Archived trips' : 'Trips'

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
        {(row) => <CardBody trip={row} archived={archived} canEdit={canEdit} onArchive={onArchive} />}
      </Cards>
    </>
  )
}

/** "Both · 3 days · PKR 16,500 · next May 6th, 2027" on a card (mockup `m3-07`). */
const cardLine = (trip: TripRow) =>
  [
    tripTypeAndDays(trip),
    formatPKR(trip.basePrice),
    trip.nextDepartureDate ? `next ${nextDepartureText(trip)}` : nextDepartureText(trip),
  ].join(' · ')

type CardBodyProps = ActionsProps & { archived: boolean; canEdit: boolean }

const CardBody = ({ trip, archived, canEdit, onArchive }: CardBodyProps) => {
  if (archived) {
    return <span className="text-sm text-muted-foreground">{`${tripTypeAndDays(trip)} · ${archivedOn(trip)}`}</span>
  }
  return (
    <>
      <span className="text-sm text-muted-foreground">{cardLine(trip)}</span>
      <StatusBadges trip={trip} />
      {canEdit && <Actions trip={trip} onArchive={onArchive} />}
    </>
  )
}

type CardsProps = Omit<ContentRowsArgs<TripRow>, 'archived'> & { label: string; children: (row: TripRow) => ReactNode }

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
          <span className="font-semibold">{row.title}</span>
          {children(row)}
        </li>
      ))}
    </ul>
  )
}

export default TripRows
