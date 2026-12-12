'use client'

import { ShieldBan } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import SegmentedControl from '@/app/_components/shared/SegmentedControl'
import { useBlockedList, useEndIpBlock } from '@/hooks/use-ip-blocks'
import { ApiError } from '@/lib/api'
import { type BlockedFilters, type IpBlock, isBlockedFiltered, NO_BLOCKED_FILTERS } from '@/lib/ip-blocks'

import BlockedRows from './BlockedRows'
import ListResults from './ListResults'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'ended', label: 'Ended' },
] as const
const KIND_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'automatic', label: 'Automatic' },
  { value: 'manual', label: 'Manual' },
] as const
const UNBLOCK_FAILED = 'We could not unblock this address. Check your connection and try again.'
/** "All" is no filter. */
const unlessAll = <Value extends string>(value: Value | 'all') => (value === 'all' ? '' : value)
const EMPTY = {
  icon: <ShieldBan />,
  title: 'No blocked addresses',
  description: 'Addresses show here when our server or an admin blocks them.',
}

type BlockedListProps = {
  filters: BlockedFilters
  onChange: (filters: BlockedFilters, how?: 'push' | 'replace') => void
}

/** Status, kind and IP (spec M7-09 AC-3); each change goes back to page 1. */
const Filters = ({ filters, onChange }: BlockedListProps) => {
  const change = (patch: Partial<BlockedFilters>, how?: 'push' | 'replace') =>
    onChange({ ...filters, ...patch, page: 1 }, how)
  return (
    <form
      role="search"
      aria-label="Filter blocked addresses"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <SegmentedControl
        label="Status"
        options={STATUS_OPTIONS}
        value={filters.status || 'all'}
        onChange={(status) => change({ status: unlessAll(status) })}
      />
      <SegmentedControl
        label="Kind"
        options={KIND_OPTIONS}
        value={filters.kind || 'all'}
        onChange={(kind) => change({ kind: unlessAll(kind) })}
      />
      <SearchBox label="IP" placeholder="IP address" value={filters.ip} onSearch={(ip, how) => change({ ip }, how)} />
      {isBlockedFiltered(filters) && <ClearFilters onClear={() => onChange(NO_BLOCKED_FILTERS)} />}
    </form>
  )
}

/** The API's 404 or 409 message, shown in a toast after the list is asked again (spec M7-09 Error behavior). */
const staleMessageOf = (error: unknown) =>
  error instanceof ApiError && (error.status === 404 || error.status === 409) ? error.message : null

/**
 * The Blocked tab (spec M7-09 AC-3, AC-7, AC-8): every block, newest first, with Unblock behind a confirmation.
 * A network failure keeps the confirmation open with a message.
 */
const BlockedList = ({ filters, onChange }: BlockedListProps) => {
  const list = useBlockedList(filters)
  const end = useEndIpBlock()
  const [unblocking, setUnblocking] = useState<IpBlock | null>(null)
  const unblockError = end.isError && !staleMessageOf(end.error) ? UNBLOCK_FAILED : undefined

  const close = () => {
    end.reset()
    setUnblocking(null)
  }
  const confirm = (block: IpBlock) =>
    end.mutate(block.id, {
      onSuccess: () => {
        toast.success(`${block.ip} is unblocked`)
        close()
      },
      onError: (error) => {
        const stale = staleMessageOf(error)
        if (!stale) return
        toast.error(stale)
        close()
      },
    })

  return (
    <>
      <Filters filters={filters} onChange={onChange} />
      <ListResults
        list={list}
        page={filters.page}
        isFiltered={isBlockedFiltered(filters)}
        empty={EMPTY}
        onClear={() => onChange(NO_BLOCKED_FILTERS)}
        onPageChange={(page) => onChange({ ...filters, page })}
      >
        {(rows, state) => <BlockedRows rows={rows} {...state} onUnblock={setUnblocking} />}
      </ListResults>
      <ConfirmDialog
        open={unblocking !== null}
        onOpenChange={(open) => !open && close()}
        title={`Unblock ${unblocking?.ip ?? ''}?`}
        description="Requests from this address are let in again at once."
        confirmLabel="Unblock"
        pendingLabel="Unblocking"
        isPending={end.isPending}
        error={unblockError}
        onConfirm={() => unblocking && confirm(unblocking)}
      />
    </>
  )
}

export default BlockedList
