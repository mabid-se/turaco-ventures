'use client'

import { ShieldAlert } from 'lucide-react'

import DateRangeChip from '@/app/_components/shared/DateRangeChip'
import { ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import SegmentedControl from '@/app/_components/shared/SegmentedControl'
import { useRefusedList } from '@/hooks/use-ip-blocks'
import {
  isRefusedFiltered,
  NO_REFUSED_FILTERS,
  REFUSAL_REASONS,
  type RefusalReason,
  type RefusedFilters,
} from '@/lib/ip-blocks'

import ListResults from './ListResults'
import RefusedRows from './RefusedRows'

type ReasonOption = RefusalReason | 'all'
const REASON_OPTIONS: { value: ReasonOption; label: string }[] = [
  { value: 'all', label: 'All' },
  ...Object.entries(REFUSAL_REASONS).map(([value, label]) => ({ value: value as RefusalReason, label })),
]
const EMPTY = {
  icon: <ShieldAlert />,
  title: 'No refused requests',
  description: 'Requests show here when our server turns one away.',
}

type RefusedListProps = {
  filters: RefusedFilters
  today: string
  onChange: (filters: RefusedFilters, how?: 'push' | 'replace') => void
  /** Opens "Block an address" with this IP (AC-5). */
  onBlock: (ip: string) => void
}

/** Dates, IP and reason (spec M7-09 AC-4); each change goes back to page 1. */
const Filters = ({ filters, today, onChange }: Omit<RefusedListProps, 'onBlock'>) => {
  const change = (patch: Partial<RefusedFilters>, how?: 'push' | 'replace') =>
    onChange({ ...filters, ...patch, page: 1 }, how)
  return (
    <form
      role="search"
      aria-label="Filter refused requests"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <DateRangeChip
        name="Dates"
        summary="Refused"
        value={{ from: filters.from, to: filters.to }}
        month={today}
        onChange={(range) => change(range)}
      />
      <SearchBox label="IP" placeholder="IP address" value={filters.ip} onSearch={(ip, how) => change({ ip }, how)} />
      <SegmentedControl
        label="Reason"
        options={REASON_OPTIONS}
        value={filters.reason || 'all'}
        onChange={(reason) => change({ reason: reason === 'all' ? '' : reason })}
      />
      {isRefusedFiltered(filters) && <ClearFilters onClear={() => onChange(NO_REFUSED_FILTERS)} />}
    </form>
  )
}

/**
 * The Refused requests tab (spec M7-09 AC-4, AC-5, AC-8): every refusal, newest first, with "Block this IP" on each
 * known address and the DB-IP credit its licence asks for.
 */
const RefusedList = ({ filters, today, onChange, onBlock }: RefusedListProps) => {
  const list = useRefusedList(filters)
  return (
    <>
      <Filters filters={filters} today={today} onChange={onChange} />
      <ListResults
        list={list}
        page={filters.page}
        isFiltered={isRefusedFiltered(filters)}
        empty={EMPTY}
        onClear={() => onChange(NO_REFUSED_FILTERS)}
        onPageChange={(page) => onChange({ ...filters, page })}
      >
        {(rows, state) => <RefusedRows rows={rows} {...state} onBlock={onBlock} />}
      </ListResults>
      <p className="border-t px-4 py-3 text-sm text-muted-foreground">
        <a href="https://db-ip.com" className="underline underline-offset-4 hover:text-foreground">
          IP Geolocation by DB-IP
        </a>
      </p>
    </>
  )
}

export default RefusedList
