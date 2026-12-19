'use client'

import FilterChip, { ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import AddedByChip from '@/app/admin/_components/ContentList/AddedByChip'
import { useDestinationCreators } from '@/hooks/use-destinations'
import { REGION_NAMES } from '@/lib/constants'
import { clearedContentList, type ContentListState, isContentFiltered } from '@/lib/content-list'
import { DESTINATION_CHIPS, DESTINATION_STATUS_LABELS } from '@/lib/destinations'
import { chipLabel } from '@/lib/lead-inbox'

type State = ContentListState<typeof DESTINATION_CHIPS>

const optionsOf = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }))
const REGION_OPTIONS = optionsOf(REGION_NAMES)
const STATUS_OPTIONS = optionsOf(DESTINATION_STATUS_LABELS)

type DestinationFiltersProps = { state: State; onChange: (state: State, how?: 'push' | 'replace') => void }

/** The search and the Region and Status chips, each including or excluding (spec M3-03 AC-2). Back to page 1. */
const DestinationFilters = ({ state, onChange }: DestinationFiltersProps) => {
  const change = (patch: Partial<State>, how?: 'push' | 'replace') => onChange({ ...state, ...patch, page: 1 }, how)
  const creators = useDestinationCreators()
  const { region, status } = state.chips

  return (
    <form
      role="search"
      aria-label="Filter destinations"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <SearchBox
        label="Search destinations"
        placeholder="Name or web address"
        value={state.q}
        onSearch={(q, how) => change({ q }, how)}
      />
      <FilterChip
        name="Region"
        label={chipLabel('Region', region, REGION_NAMES)}
        searchLabel="Search regions"
        noMatch="No regions match"
        options={REGION_OPTIONS}
        value={region}
        onChange={(chip) => change({ chips: { ...state.chips, region: chip } })}
      />
      <FilterChip
        name="Status"
        label={chipLabel('Status', status, DESTINATION_STATUS_LABELS)}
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

export default DestinationFilters
