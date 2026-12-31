'use client'

import { Archive, Pencil, Star } from 'lucide-react'
import Link from 'next/link'
import { type ReactNode, useMemo } from 'react'

import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { ContentRowsArgs } from '@/app/admin/_components/ContentList/ContentResults'
import { HOTELS_PAGE_LINK } from '@/lib/auth'
import { addedByLine } from '@/lib/content-list'
import { formatDate } from '@/lib/format/formatDate'
import { type HotelRow, starsText } from '@/lib/hotels'

const pageOf = (hotel: HotelRow) => `${HOTELS_PAGE_LINK}/${hotel.slug}`
const archivedOn = (hotel: HotelRow) => (hotel.archivedAt ? `Archived ${formatDate(hotel.archivedAt)}` : 'Archived')

/** The star rating as stars, read as "3 stars"; "No rating" without one. */
export const Stars = ({ rating }: { rating: number | null }) => {
  if (rating === null) return <span className="text-muted-foreground">No rating</span>
  return (
    <span role="img" aria-label={starsText(rating)} className="inline-flex items-center gap-0.5">
      {Array.from({ length: rating }, (_, star) => (
        <Star key={star} aria-hidden="true" className="size-4 fill-current text-warning" />
      ))}
    </span>
  )
}

/** The cover photo and the name as a link to the hotel's page. */
const NameCell = ({ hotel }: { hotel: HotelRow }) => (
  <span className="flex items-center gap-3">
    {hotel.coverImageUrl && (
      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg">
        <RemotePhoto src={hotel.coverImageUrl} alt="" sizes="3rem" className="object-cover" />
      </span>
    )}
    <span className="grid min-w-0 gap-0.5">
      <Link href={pageOf(hotel)} className="font-semibold hover:underline hover:underline-offset-4">
        {hotel.name}
      </Link>
      <span className="text-xs text-muted-foreground">{addedByLine(hotel.createdBy)}</span>
    </span>
  </span>
)

const VendorCell = ({ hotel }: { hotel: HotelRow }) =>
  hotel.vendor ? <>{hotel.vendor.name}</> : <span className="text-muted-foreground">None</span>

const StatusBadges = ({ hotel }: { hotel: HotelRow }) => (
  <span className="flex flex-wrap gap-1.5">
    {hotel.isPublished && <Badge variant="success">Published</Badge>}
    {!hotel.isPublished && <Badge variant="outline">Draft</Badge>}
    {hotel.isPricePublic && <Badge variant="secondary">Price shown</Badge>}
    {!hotel.isPricePublic && <Badge variant="outline">Price hidden</Badge>}
  </span>
)

type ActionsProps = { hotel: HotelRow; onArchive: (hotel: HotelRow) => void }

/** "Open and edit" and "Archive", for the super admin and operations (spec M3-04 AC-1, AC-11). */
const Actions = ({ hotel, onArchive }: ActionsProps) => (
  <span className="flex justify-end gap-1">
    <Button asChild variant="ghost" size="icon">
      <Link href={pageOf(hotel)} aria-label={`Open and edit ${hotel.name}`} title="Open and edit">
        <Pencil aria-hidden="true" />
      </Link>
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Archive ${hotel.name}`}
      aria-haspopup="dialog"
      title="Archive"
      onClick={() => onArchive(hotel)}
    >
      <Archive aria-hidden="true" />
    </Button>
  </span>
)

const ACTIVE: DataTableColumn<HotelRow>[] = [
  { id: 'hotel', header: 'Hotel', cell: (row) => <NameCell hotel={row} /> },
  { id: 'destination', header: 'Destination', cell: (row) => row.destination.name },
  { id: 'stars', header: 'Stars', cell: (row) => <Stars rating={row.starRating} /> },
  { id: 'vendor', header: 'Vendor', cell: (row) => <VendorCell hotel={row} /> },
  { id: 'status', header: 'Status', cell: (row) => <StatusBadges hotel={row} /> },
]

const ARCHIVED: DataTableColumn<HotelRow>[] = [
  { id: 'hotel', header: 'Hotel', cell: (row) => row.name },
  { id: 'destination', header: 'Destination', cell: (row) => row.destination.name },
  { id: 'archived', header: 'Archived', cell: archivedOn },
]

type HotelRowsProps = ContentRowsArgs<HotelRow> & { canEdit: boolean; onArchive: (hotel: HotelRow) => void }

/** The tab's rows (spec M3-04 AC-1, mockup `m3-07`): a table from 1024 px, cards below it. Archived rows have no actions. */
const HotelRows = ({ rows, archived, isLoading, isRefreshing, canEdit, onArchive }: HotelRowsProps) => {
  const columns = useMemo(() => {
    if (archived) return ARCHIVED
    if (!canEdit) return ACTIVE
    const actions = (row: HotelRow) => <Actions hotel={row} onArchive={onArchive} />
    return [...ACTIVE, { id: 'actions', header: 'Actions', hideHeader: true, align: 'end' as const, cell: actions }]
  }, [archived, canEdit, onArchive])
  const caption = archived ? 'Archived hotels' : 'Hotels'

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
        {(row) => <CardBody hotel={row} archived={archived} canEdit={canEdit} onArchive={onArchive} />}
      </Cards>
    </>
  )
}

type CardBodyProps = ActionsProps & { archived: boolean; canEdit: boolean }

const CardBody = ({ hotel, archived, canEdit, onArchive }: CardBodyProps) => {
  if (archived) {
    return <span className="text-sm text-muted-foreground">{`${hotel.destination.name} · ${archivedOn(hotel)}`}</span>
  }
  return (
    <>
      <span className="text-sm text-muted-foreground">
        {[hotel.destination.name, starsText(hotel.starRating), hotel.vendor?.name].filter(Boolean).join(' · ')}
      </span>
      <StatusBadges hotel={hotel} />
      {canEdit && <Actions hotel={hotel} onArchive={onArchive} />}
    </>
  )
}

type CardsProps = Omit<ContentRowsArgs<HotelRow>, 'archived'> & {
  label: string
  children: (row: HotelRow) => ReactNode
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

export default HotelRows
