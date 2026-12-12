'use client'

import DateRangeChip from '@/app/_components/shared/DateRangeChip'
import { ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import SegmentedControl from '@/app/_components/shared/SegmentedControl'
import { isVisitFiltered, NO_VISIT_FILTERS, type VisitFilters, type VisitorKind } from '@/lib/visits'

type Kind = VisitorKind | 'all'
const KIND_OPTIONS: { value: Kind; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'guest', label: 'Guests' },
  { value: 'registered', label: 'Registered' },
]

/** The text filters: the box's name, its hint and the filter it sets (the API matches whole values, `q` a part). */
const TEXT_BOXES = [
  { key: 'q', label: 'Name or email', placeholder: 'Name or email' },
  { key: 'country', label: 'Country', placeholder: 'Country code or name' },
  { key: 'city', label: 'City', placeholder: 'City' },
  { key: 'campaign', label: 'Campaign', placeholder: 'Campaign (utm_campaign)' },
  { key: 'ip', label: 'IP', placeholder: 'IP address' },
] as const

type VisitorFiltersProps = {
  filters: VisitFilters
  today: string
  onChange: (filters: VisitFilters, how?: 'push' | 'replace') => void
}

/** Dates, visitor kind, the text filters and "Show bots" (spec M7-08 AC-3); each change goes back to page 1. */
const VisitorFilters = ({ filters, today, onChange }: VisitorFiltersProps) => {
  const change = (patch: Partial<VisitFilters>, how?: 'push' | 'replace') =>
    onChange({ ...filters, ...patch, page: 1 }, how)
  return (
    <form
      role="search"
      aria-label="Filter visits"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <SegmentedControl
        label="Visitor"
        options={KIND_OPTIONS}
        value={filters.visitor || 'all'}
        onChange={(kind) => change({ visitor: kind === 'all' ? '' : kind })}
      />
      <DateRangeChip
        name="Dates"
        summary="Visits started"
        value={{ from: filters.from, to: filters.to }}
        month={today}
        onChange={(range) => change(range)}
      />
      {TEXT_BOXES.map((box) => (
        <SearchBox
          key={box.key}
          label={box.label}
          placeholder={box.placeholder}
          value={filters[box.key]}
          onSearch={(text, how) => change({ [box.key]: text }, how)}
        />
      ))}
      <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 px-2 text-sm font-semibold">
        <input
          type="checkbox"
          className="size-5 accent-primary"
          checked={filters.bots}
          onChange={(event) => change({ bots: event.target.checked })}
        />
        Show bots
      </label>
      {isVisitFiltered(filters) && (
        <ClearFilters onClear={() => onChange({ ...NO_VISIT_FILTERS, bots: filters.bots })} />
      )}
    </form>
  )
}

export default VisitorFilters
