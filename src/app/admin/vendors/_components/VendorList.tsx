'use client'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import { Button } from '@/app/_components/ui/button'
import type { useVendorList } from '@/hooks/use-vendors'
import { NEW_VENDOR_PAGE_LINK } from '@/lib/auth'
import { clearedVendorList, isVendorFiltered, VENDOR_PAGE_SIZE, type VendorRow } from '@/lib/vendors'
import { Archive, Briefcase, SearchX } from 'lucide-react'
import Link from 'next/link'

import { ActiveRows, ArchivedRows } from './VendorRows'

type VendorListProps = {
  vendors: ReturnType<typeof useVendorList>
  canEdit: boolean
  onArchive: (vendor: VendorRow) => void
}

/**
 * The tab's results (spec M3-02 AC-1, AC-6, Error behavior): the rows with the pages, or the loading, empty, no-match
 * and error states.
 */
const VendorList = ({ vendors, canEdit, onArchive }: VendorListProps) => {
  const { state, update, list, retry } = vendors
  const filtered = isVendorFiltered(state)

  if (list.isError) {
    return (
      <div className="p-4">
        <ErrorState
          title="We could not load the vendors"
          message="We could not reach the server. Please try again in a minute."
          onRetry={retry}
        />
      </div>
    )
  }
  const answer = list.data
  if (answer && answer.meta.total === 0) {
    return (
      <div className="p-4">
        <NoRows
          filtered={filtered}
          archived={state.tab === 'archived'}
          canEdit={canEdit}
          onClear={() => update(clearedVendorList(state))}
        />
      </div>
    )
  }

  const rows = answer?.data ?? []
  const isLoading = !answer
  const isRefreshing = list.isPlaceholderData
  return (
    <>
      {state.tab === 'archived' && (
        <p className="flex items-start gap-2 border-b px-4 py-3 text-sm text-muted-foreground sm:px-5">
          <Archive aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          Archived vendors are kept for old trips and payments. They cannot be restored yet.
        </p>
      )}
      {state.tab === 'archived' && <ArchivedRows vendors={rows} isLoading={isLoading} isRefreshing={isRefreshing} />}
      {state.tab === 'active' && (
        <ActiveRows
          vendors={rows}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          canEdit={canEdit}
          onArchive={onArchive}
        />
      )}
      {answer && (
        <ListPages
          page={state.page}
          pageCount={Math.max(1, Math.ceil(answer.meta.total / answer.meta.pageSize))}
          pageSize={VENDOR_PAGE_SIZE}
          total={answer.meta.total}
          isPaging={isRefreshing}
          onPageChange={(page) => update({ ...state, page })}
        />
      )}
    </>
  )
}

type NoRowsProps = { filtered: boolean; archived: boolean; canEdit: boolean; onClear: () => void }

/** No match for the filters, no archived vendors, or no vendors at all (with "Add vendor" for editors). */
const NoRows = ({ filtered, archived, canEdit, onClear }: NoRowsProps) => {
  if (filtered) {
    return (
      <EmptyState
        icon={<SearchX />}
        title="No vendors match"
        description="Try another name, code or phone, or clear the filters."
        action={
          <Button type="button" variant="outline" onClick={onClear}>
            Clear filters
          </Button>
        }
      />
    )
  }
  if (archived) {
    return <EmptyState icon={<Archive />} title="No archived vendors" description="Vendors you archive show here." />
  }
  return (
    <EmptyState
      icon={<Briefcase />}
      title="No vendors yet"
      description="Add the hotels, transporters, guides and others you work with, so hotels and vehicles can be linked to them."
      action={
        canEdit && (
          <Button asChild>
            <Link href={NEW_VENDOR_PAGE_LINK}>Add vendor</Link>
          </Button>
        )
      }
    />
  )
}

export default VendorList
