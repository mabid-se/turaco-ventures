'use client'

import FilterChip, { ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import { type ChipFilter, chipLabel } from '@/lib/lead-inbox'
import {
  clearedVendorList,
  COMMON_VENDOR_CITIES,
  isVendorFiltered,
  VENDOR_TYPE_LABELS,
  type VendorListState,
  type VendorType,
} from '@/lib/vendors'

const TYPE_OPTIONS = Object.entries(VENDOR_TYPE_LABELS).map(([value, label]) => ({ value, label }))
const CITY_OPTIONS = COMMON_VENDOR_CITIES.map((city) => ({ value: city, label: city }))

type VendorFiltersProps = {
  state: VendorListState
  onChange: (state: VendorListState, how?: 'push' | 'replace') => void
}

/**
 * The search and the Type and City chips, each including or excluding several values (spec M3-02 AC-2 to AC-4). The
 * City chip suggests common cities and takes any typed part of a name (Q2 A). Every change goes back to page 1.
 */
const VendorFilters = ({ state, onChange }: VendorFiltersProps) => {
  const change = (patch: Partial<VendorListState>, how?: 'push' | 'replace') =>
    onChange({ ...state, ...patch, page: 1 }, how)

  return (
    <form
      role="search"
      aria-label="Filter vendors"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <SearchBox
        label="Search vendors"
        placeholder="Name, code or phone"
        value={state.q}
        onSearch={(q, how) => change({ q }, how)}
      />
      <FilterChip
        name="Type"
        label={chipLabel('Type', state.type, VENDOR_TYPE_LABELS)}
        searchLabel="Search types"
        noMatch="No types match"
        options={TYPE_OPTIONS}
        value={state.type}
        onChange={(type) => change({ type: type as ChipFilter<VendorType> })}
      />
      <FilterChip
        name="City"
        label={chipLabel('City', state.city, {})}
        searchLabel="Search cities"
        noMatch="No cities match"
        options={CITY_OPTIONS}
        value={state.city}
        allowTyped
        onChange={(city) => change({ city })}
      />
      {isVendorFiltered(state) && <ClearFilters onClear={() => onChange(clearedVendorList(state))} />}
    </form>
  )
}

export default VendorFilters
