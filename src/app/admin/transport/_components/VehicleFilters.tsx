'use client'

import FilterChip, { ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import AddedByChip from '@/app/admin/_components/ContentList/AddedByChip'
import { useVehicleCreators } from '@/hooks/use-vehicles'
import { clearedContentList, type ContentListState, isContentFiltered } from '@/lib/content-list'
import { chipLabel } from '@/lib/lead-inbox'
import { VEHICLE_CHIPS, VEHICLE_STATUS_LABELS, VEHICLE_TYPE_LABELS } from '@/lib/vehicles'

type State = ContentListState<typeof VEHICLE_CHIPS>

const optionsOf = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }))
const TYPE_OPTIONS = optionsOf(VEHICLE_TYPE_LABELS)
const STATUS_OPTIONS = optionsOf(VEHICLE_STATUS_LABELS)

type VehicleFiltersProps = { state: State; onChange: (state: State, how?: 'push' | 'replace') => void }

/** The search and the Type and Status chips, each including or excluding (spec M3-05 AC-2). Back to page 1. */
const VehicleFilters = ({ state, onChange }: VehicleFiltersProps) => {
  const change = (patch: Partial<State>, how?: 'push' | 'replace') => onChange({ ...state, ...patch, page: 1 }, how)
  const creators = useVehicleCreators()
  const { type, status } = state.chips

  return (
    <form
      role="search"
      aria-label="Filter vehicles"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <SearchBox
        label="Search vehicles"
        placeholder="Vehicle name"
        value={state.q}
        onSearch={(q, how) => change({ q }, how)}
      />
      <FilterChip
        name="Type"
        label={chipLabel('Type', type, VEHICLE_TYPE_LABELS)}
        searchLabel="Search types"
        noMatch="No types match"
        options={TYPE_OPTIONS}
        value={type}
        onChange={(chip) => change({ chips: { ...state.chips, type: chip } })}
      />
      <FilterChip
        name="Status"
        label={chipLabel('Status', status, VEHICLE_STATUS_LABELS)}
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

export default VehicleFilters
