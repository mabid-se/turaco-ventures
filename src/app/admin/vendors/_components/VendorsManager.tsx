'use client'

import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { useVendorList } from '@/hooks/use-vendors'
import { NEW_VENDOR_PAGE_LINK } from '@/lib/auth'
import { vendorCountLine, type VendorListState, type VendorRow, type VendorTab } from '@/lib/vendors'
import { Eye, Plus } from 'lucide-react'
import Link from 'next/link'
import { type KeyboardEvent, useRef, useState } from 'react'

import ArchiveVendorDialog from './ArchiveVendorDialog'
import VendorFilters from './VendorFilters'
import VendorList from './VendorList'

type VendorsManagerProps = {
  initial: VendorListState
  /** The super admin and operations add, edit and archive; every other staff role only reads (spec M3-02 AC-12). */
  canEdit: boolean
}

/**
 * The vendors page (spec M3-02 AC-1 to AC-7, mockup `m3-01`): the header with the active count and "Add vendor", the
 * Active and Archived tabs with their counts, the search and chips, and the list with its pages.
 */
const VendorsManager = ({ initial, canEdit }: VendorsManagerProps) => {
  const vendors = useVendorList(initial)
  const { state, update, counts } = vendors
  const [archiving, setArchiving] = useState<{ vendor: VendorRow; open: boolean } | null>(null)

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-h2">Vendors</h1>
            {!canEdit && (
              <Badge variant="secondary">
                <Eye aria-hidden="true" />
                Read only
              </Badge>
            )}
          </div>
          {counts.active !== null && (
            <p className="mt-2 text-muted-foreground">
              <strong className="font-semibold text-foreground">{vendorCountLine(counts.active)}</strong> · the hotels,
              transporters, guides and others we work with. Vendors never sign in.
            </p>
          )}
        </div>
        {canEdit && (
          <Button asChild className="active:scale-95">
            <Link href={NEW_VENDOR_PAGE_LINK}>
              <Plus aria-hidden="true" />
              Add vendor
            </Link>
          </Button>
        )}
      </div>
      <div className="mt-6 rounded-2xl border bg-card text-card-foreground shadow-sm">
        <VendorTabs tab={state.tab} counts={counts} onChange={(tab) => update({ ...state, tab, page: 1 })} />
        <div
          role="tabpanel"
          id={`panel-${state.tab}`}
          aria-labelledby={`tab-${state.tab}`}
          className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
        >
          <VendorFilters state={state} onChange={update} />
          <VendorList
            vendors={vendors}
            canEdit={canEdit}
            onArchive={(vendor) => setArchiving({ vendor, open: true })}
          />
        </div>
      </div>
      {archiving && (
        <ArchiveVendorDialog
          vendor={archiving.vendor}
          open={archiving.open}
          onOpenChange={(open) => setArchiving((current) => current && { ...current, open })}
        />
      )}
    </>
  )
}

const TABS: { tab: VendorTab; label: string }[] = [
  { tab: 'active', label: 'Active' },
  { tab: 'archived', label: 'Archived' },
]

type VendorTabsProps = {
  tab: VendorTab
  counts: Record<VendorTab, number | null>
  onChange: (tab: VendorTab) => void
}

/** The two tabs; Left and Right move between them, as the tabs pattern asks. */
const VendorTabs = ({ tab, counts, onChange }: VendorTabsProps) => {
  const buttons = useRef<Record<VendorTab, HTMLButtonElement | null>>({ active: null, archived: null })
  const move = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const next = tab === 'active' ? 'archived' : 'active'
    onChange(next)
    buttons.current[next]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label="Active and archived vendors"
      className="flex scrollbar-none gap-6 overflow-x-auto border-b px-4 sm:px-5"
    >
      {TABS.map((item) => (
        <button
          key={item.tab}
          ref={(button) => {
            buttons.current[item.tab] = button
          }}
          type="button"
          role="tab"
          id={`tab-${item.tab}`}
          aria-selected={tab === item.tab}
          aria-controls={`panel-${item.tab}`}
          tabIndex={tab === item.tab ? 0 : -1}
          onClick={() => onChange(item.tab)}
          onKeyDown={move}
          className="relative inline-flex min-h-12 shrink-0 cursor-pointer items-center gap-2 px-1 text-sm font-semibold text-muted-foreground transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary after:opacity-0 after:transition-opacity hover:text-foreground aria-selected:text-foreground aria-selected:after:opacity-100 motion-reduce:transition-none"
        >
          {item.label}
          {counts[item.tab] !== null && (
            <>
              {' '}
              <Badge variant="secondary">{counts[item.tab]}</Badge>
            </>
          )}
        </button>
      ))}
    </div>
  )
}

export default VendorsManager
