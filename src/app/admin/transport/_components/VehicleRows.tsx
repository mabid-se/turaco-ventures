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
import { TRANSPORT_PAGE_LINK } from '@/lib/auth'
import { addedByLine } from '@/lib/content-list'
import { formatDate } from '@/lib/format/formatDate'
import { seatsText, VEHICLE_TYPE_LABELS, type VehicleRow } from '@/lib/vehicles'

const pageOf = (vehicle: VehicleRow) => `${TRANSPORT_PAGE_LINK}/${vehicle.slug}`
const typeOf = (vehicle: VehicleRow) => VEHICLE_TYPE_LABELS[vehicle.type]
const archivedOn = (vehicle: VehicleRow) =>
  vehicle.archivedAt ? `Archived ${formatDate(vehicle.archivedAt)}` : 'Archived'

/** The cover photo and the name as a link to the vehicle's page. */
const NameCell = ({ vehicle }: { vehicle: VehicleRow }) => (
  <span className="flex items-center gap-3">
    {vehicle.coverImageUrl && (
      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg">
        <RemotePhoto src={vehicle.coverImageUrl} alt="" sizes="3rem" className="object-cover" />
      </span>
    )}
    <span className="grid min-w-0 gap-0.5">
      <Link href={pageOf(vehicle)} className="font-semibold hover:underline hover:underline-offset-4">
        {vehicle.name}
      </Link>
      <span className="text-xs text-muted-foreground">{addedByLine(vehicle.createdBy)}</span>
    </span>
  </span>
)

/** The vendor's name (the API's row has no code), or "None". */
const VendorCell = ({ vehicle }: { vehicle: VehicleRow }) =>
  vehicle.vendor ? <>{vehicle.vendor.name}</> : <span className="text-muted-foreground">None</span>

const StatusBadges = ({ vehicle }: { vehicle: VehicleRow }) => (
  <span className="flex flex-wrap gap-1.5">
    {vehicle.isPublished && <Badge variant="success">Published</Badge>}
    {!vehicle.isPublished && <Badge variant="outline">Draft</Badge>}
    {vehicle.isPricePublic && <Badge variant="secondary">Price shown</Badge>}
    {!vehicle.isPricePublic && <Badge variant="outline">Price hidden</Badge>}
  </span>
)

type ActionsProps = { vehicle: VehicleRow; onArchive: (vehicle: VehicleRow) => void }

/** "Open and edit" and "Archive", for the super admin and operations (spec M3-05 AC-1, AC-9). */
const Actions = ({ vehicle, onArchive }: ActionsProps) => (
  <span className="flex justify-end gap-1">
    <Button asChild variant="ghost" size="icon">
      <Link href={pageOf(vehicle)} aria-label={`Open and edit ${vehicle.name}`} title="Open and edit">
        <Pencil aria-hidden="true" />
      </Link>
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Archive ${vehicle.name}`}
      aria-haspopup="dialog"
      title="Archive"
      onClick={() => onArchive(vehicle)}
    >
      <Archive aria-hidden="true" />
    </Button>
  </span>
)

const ACTIVE: DataTableColumn<VehicleRow>[] = [
  { id: 'vehicle', header: 'Vehicle', cell: (row) => <NameCell vehicle={row} /> },
  { id: 'type', header: 'Type', cell: typeOf },
  { id: 'seats', header: 'Seats', cell: (row) => row.capacity },
  { id: 'vendor', header: 'Vendor', cell: (row) => <VendorCell vehicle={row} /> },
  { id: 'status', header: 'Status', cell: (row) => <StatusBadges vehicle={row} /> },
]

const ARCHIVED: DataTableColumn<VehicleRow>[] = [
  { id: 'vehicle', header: 'Vehicle', cell: (row) => row.name },
  { id: 'type', header: 'Type', cell: typeOf },
  { id: 'archived', header: 'Archived', cell: archivedOn },
]

type VehicleRowsProps = ContentRowsArgs<VehicleRow> & { canEdit: boolean; onArchive: (vehicle: VehicleRow) => void }

/** The tab's rows (spec M3-05 AC-1, mockup `m3-07`): a table from 1024 px, cards below it. Archived rows have no actions. */
const VehicleRows = ({ rows, archived, isLoading, isRefreshing, canEdit, onArchive }: VehicleRowsProps) => {
  const columns = useMemo(() => {
    if (archived) return ARCHIVED
    if (!canEdit) return ACTIVE
    const actions = (row: VehicleRow) => <Actions vehicle={row} onArchive={onArchive} />
    return [...ACTIVE, { id: 'actions', header: 'Actions', hideHeader: true, align: 'end' as const, cell: actions }]
  }, [archived, canEdit, onArchive])
  const caption = archived ? 'Archived vehicles' : 'Transport'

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
        {(row) => <CardBody vehicle={row} archived={archived} canEdit={canEdit} onArchive={onArchive} />}
      </Cards>
    </>
  )
}

type CardBodyProps = ActionsProps & { archived: boolean; canEdit: boolean }

const CardBody = ({ vehicle, archived, canEdit, onArchive }: CardBodyProps) => {
  if (archived) {
    return <span className="text-sm text-muted-foreground">{`${typeOf(vehicle)} · ${archivedOn(vehicle)}`}</span>
  }
  return (
    <>
      <span className="text-sm text-muted-foreground">
        {[typeOf(vehicle), `up to ${seatsText(vehicle.capacity)}`, vehicle.vendor?.name].filter(Boolean).join(' · ')}
      </span>
      <StatusBadges vehicle={vehicle} />
      {canEdit && <Actions vehicle={vehicle} onArchive={onArchive} />}
    </>
  )
}

type CardsProps = Omit<ContentRowsArgs<VehicleRow>, 'archived'> & {
  label: string
  children: (row: VehicleRow) => ReactNode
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

export default VehicleRows
