'use client'

import FilterChip, { ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import AddedByChip from '@/app/admin/_components/ContentList/AddedByChip'
import { useHotelCreators, useHotelDestinations } from '@/hooks/use-hotels'
import { clearedContentList, type ContentListState, isContentFiltered } from '@/lib/content-list'
import { HOTEL_CHIPS, HOTEL_STATUS_LABELS } from '@/lib/hotels'
import { chipLabel } from '@/lib/lead-inbox'

type State = ContentListState<typeof HOTEL_CHIPS>

const STATUS_OPTIONS = Object.entries(HOTEL_STATUS_LABELS).map(([value, label]) => ({ value, label }))

type HotelFiltersProps = { state: State; onChange: (state: State, how?: 'push' | 'replace') => void }

/** The search and the Destination and Status chips, each including or excluding (spec M3-04 AC-2). Back to page 1. */
const HotelFilters = ({ state, onChange }: HotelFiltersProps) => {
  const destinations = useHotelDestinations()
  const destinationOptions = (destinations.data ?? []).map(({ id, name }) => ({ value: id, label: name }))
  const destinationNames = Object.fromEntries(destinationOptions.map(({ value, label }) => [value, label]))
  const change = (patch: Partial<State>, how?: 'push' | 'replace') => onChange({ ...state, ...patch, page: 1 }, how)
  const creators = useHotelCreators()
  const { destinationId, status } = state.chips

  return (
    <form
      role="search"
      aria-label="Filter hotels"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <SearchBox
        label="Search hotels"
        placeholder="Hotel name"
        value={state.q}
        onSearch={(q, how) => change({ q }, how)}
      />
      <FilterChip
        name="Destination"
        label={chipLabel('Destination', destinationId, destinationNames)}
        searchLabel="Search destinations"
        noMatch="No destinations match"
        options={destinationOptions}
        value={destinationId}
        onChange={(chip) => change({ chips: { ...state.chips, destinationId: chip } })}
      />
      <FilterChip
        name="Status"
        label={chipLabel('Status', status, HOTEL_STATUS_LABELS)}
        searchLabel="Search statuses"
        noMatch="No statuses match"
        options={STATUS_OPTIONS}
        value={status}
        onChange={(chip) => change({ chips: { ...state.chips, status: chip } })}
      />
      <AddedByChip
        value={state.chips.createdBy}
        creators={creators}
        onChange={(chip) => change({ chips: { ...state.chips, createdBy: chip } })}
      />
      {isContentFiltered(state) && <ClearFilters onClear={() => onChange(clearedContentList(state))} />}
    </form>
  )
}

export default HotelFilters
