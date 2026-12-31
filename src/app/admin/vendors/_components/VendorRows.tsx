'use client'

import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { VENDORS_PAGE_LINK } from '@/lib/auth'
import { formatDate } from '@/lib/format/formatDate'
import { displayPhone } from '@/lib/leads'
import { VENDOR_TYPE_LABELS, VENDOR_TYPES, type VendorRow, type VendorType } from '@/lib/vendors'
import { Archive, Pencil } from 'lucide-react'
import Link from 'next/link'
import { type ReactNode, useMemo } from 'react'

const vendorLink = (vendor: VendorRow) => `${VENDORS_PAGE_LINK}/${vendor.code}`

/** The vendor's name as a link to its page, with its code under it. */
const NameCell = ({ vendor }: { vendor: VendorRow }) => (
  <span className="grid gap-0.5">
    <Link href={vendorLink(vendor)} className="font-semibold hover:underline hover:underline-offset-4">
      {vendor.name}
    </Link>
    <span className="text-xs text-info tabular-nums">{vendor.code}</span>
  </span>
)

/** The types as outline badges, in the API's order. */
export const TypeBadges = ({ types }: { types: readonly VendorType[] }) => (
  <span className="flex flex-wrap gap-1.5">
    {VENDOR_TYPES.filter((type) => types.includes(type)).map((type) => (
      <Badge key={type} variant="outline">
        {VENDOR_TYPE_LABELS[type]}
      </Badge>
    ))}
  </span>
)

const ContactCell = ({ vendor }: { vendor: VendorRow }) => (
  <span className="grid gap-0.5">
    {vendor.contactPerson && <span>{vendor.contactPerson}</span>}
    <span className="text-muted-foreground tabular-nums">{displayPhone(vendor.phone)}</span>
  </span>
)

type ActionsProps = { vendor: VendorRow; onArchive: (vendor: VendorRow) => void }

/** "Open and edit" and "Archive", for the super admin and operations (spec M3-02 AC-1, AC-7). */
const Actions = ({ vendor, onArchive }: ActionsProps) => (
  <span className="flex justify-end gap-1">
    <Button asChild variant="ghost" size="icon">
      <Link href={vendorLink(vendor)} aria-label={`Open and edit ${vendor.name}`} title="Open and edit">
        <Pencil aria-hidden="true" />
      </Link>
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Archive ${vendor.name}`}
      aria-haspopup="dialog"
      title="Archive"
      onClick={() => onArchive(vendor)}
    >
      <Archive aria-hidden="true" />
    </Button>
  </span>
)

type ActiveRowsProps = {
  vendors: VendorRow[]
  isLoading: boolean
  isRefreshing: boolean
  canEdit: boolean
  onArchive: (vendor: VendorRow) => void
}

/** Active vendors: a table from 1024 px, cards below it (spec M3-02 AC-1, mockup `m3-01`). */
export const ActiveRows = ({ vendors, isLoading, isRefreshing, canEdit, onArchive }: ActiveRowsProps) => {
  const columns = useMemo<DataTableColumn<VendorRow>[]>(() => {
    const shown: DataTableColumn<VendorRow>[] = [
      { id: 'vendor', header: 'Vendor', cell: (vendor) => <NameCell vendor={vendor} /> },
      { id: 'types', header: 'Types', cell: (vendor) => <TypeBadges types={vendor.types} /> },
      { id: 'contact', header: 'Contact', cell: (vendor) => <ContactCell vendor={vendor} /> },
      { id: 'city', header: 'City', cell: (vendor) => vendor.city },
    ]
    if (!canEdit) return shown
    const actions = (vendor: VendorRow) => <Actions vendor={vendor} onArchive={onArchive} />
    return [...shown, { id: 'actions', header: 'Actions', hideHeader: true, align: 'end', cell: actions }]
  }, [canEdit, onArchive])

  return (
    <>
      <div className="hidden lg:block">
        <DataTable
          caption="Vendors"
          columns={columns}
          rows={vendors}
          getRowId={(vendor) => vendor.id}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          empty={{ title: '', description: '' }}
        />
      </div>
      <Cards label="Vendors" vendors={vendors} isLoading={isLoading} isRefreshing={isRefreshing}>
        {(vendor) => (
          <>
            <span className="mt-1 block text-sm text-muted-foreground">
              {[vendor.contactPerson, displayPhone(vendor.phone), vendor.city].filter(Boolean).join(' · ')}
            </span>
            {canEdit && <Actions vendor={vendor} onArchive={onArchive} />}
          </>
        )}
      </Cards>
    </>
  )
}

type ArchivedRowsProps = { vendors: VendorRow[]; isLoading: boolean; isRefreshing: boolean }

const archivedOn = (vendor: VendorRow) => (vendor.archivedAt ? formatDate(vendor.archivedAt) : '')

/** Archived vendors, read only, with the day they were archived (spec M3-02 AC-6). */
export const ArchivedRows = ({ vendors, isLoading, isRefreshing }: ArchivedRowsProps) => {
  const columns = useMemo<DataTableColumn<VendorRow>[]>(
    () => [
      { id: 'vendor', header: 'Vendor', cell: (vendor) => <NameCell vendor={vendor} /> },
      { id: 'types', header: 'Types', cell: (vendor) => <TypeBadges types={vendor.types} /> },
      { id: 'city', header: 'City', cell: (vendor) => vendor.city },
      { id: 'archived', header: 'Archived on', cell: archivedOn },
    ],
    [],
  )
  return (
    <>
      <div className="hidden lg:block">
        <DataTable
          caption="Archived vendors"
          columns={columns}
          rows={vendors}
          getRowId={(vendor) => vendor.id}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          empty={{ title: '', description: '' }}
        />
      </div>
      <Cards label="Archived vendors" vendors={vendors} isLoading={isLoading} isRefreshing={isRefreshing}>
        {(vendor) => (
          <span className="mt-1 block text-sm text-muted-foreground">
            {[vendor.city, `Archived ${archivedOn(vendor)}`].filter(Boolean).join(' · ')}
          </span>
        )}
      </Cards>
    </>
  )
}

type CardsProps = {
  label: string
  vendors: VendorRow[]
  isLoading: boolean
  isRefreshing: boolean
  children: (vendor: VendorRow) => ReactNode
}

/** The rows as cards below 1024 px: name and code, types, then the tab's own line. */
const Cards = ({ label, vendors, isLoading, isRefreshing, children }: CardsProps) => {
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
      {vendors.map((vendor) => (
        <li
          key={vendor.id}
          className="grid gap-2 px-4 py-4 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
        >
          <NameCell vendor={vendor} />
          <TypeBadges types={vendor.types} />
          {children(vendor)}
        </li>
      ))}
    </ul>
  )
}
