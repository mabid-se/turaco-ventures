'use client'

import FilterChip, { ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import AddedByChip from '@/app/admin/_components/ContentList/AddedByChip'
import { useTripCreators } from '@/hooks/use-admin-trips'
import { clearedContentList, type ContentListState, isContentFiltered } from '@/lib/content-list'
import { chipLabel } from '@/lib/lead-inbox'
import { TRIP_CATEGORY_LABELS, TRIP_CHIPS, TRIP_STATUS_LABELS, TRIP_TYPE_LABELS } from '@/lib/trips-admin'

type State = ContentListState<typeof TRIP_CHIPS>

const optionsOf = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }))
const CATEGORY_OPTIONS = optionsOf(TRIP_CATEGORY_LABELS)
const TYPE_OPTIONS = optionsOf(TRIP_TYPE_LABELS)
const STATUS_OPTIONS = optionsOf(TRIP_STATUS_LABELS)

type TripFiltersProps = { state: State; onChange: (state: State, how?: 'push' | 'replace') => void }

/** The search and the Category, Trip type and Status chips, each including or excluding (spec M3-06 AC-2). */
const TripFilters = ({ state, onChange }: TripFiltersProps) => {
  const change = (patch: Partial<State>, how?: 'push' | 'replace') => onChange({ ...state, ...patch, page: 1 }, how)
  const creators = useTripCreators()
  const { category, type, status } = state.chips

  return (
    <form
      role="search"
      aria-label="Filter trips"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <SearchBox
        label="Search trips"
        placeholder="Trip title or web address"
        value={state.q}
        onSearch={(q, how) => change({ q }, how)}
      />
      <FilterChip
        name="Category"
        label={chipLabel('Category', category, TRIP_CATEGORY_LABELS)}
        searchLabel="Search categories"
        noMatch="No categories match"
        options={CATEGORY_OPTIONS}
        value={category}
        onChange={(chip) => change({ chips: { ...state.chips, category: chip } })}
      />
      <FilterChip
        name="Trip type"
        label={chipLabel('Trip type', type, TRIP_TYPE_LABELS)}
        searchLabel="Search types"
        noMatch="No types match"
        options={TYPE_OPTIONS}
        value={type}
        onChange={(chip) => change({ chips: { ...state.chips, type: chip } })}
      />
      <FilterChip
        name="Status"
        label={chipLabel('Status', status, TRIP_STATUS_LABELS)}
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

export default TripFilters
