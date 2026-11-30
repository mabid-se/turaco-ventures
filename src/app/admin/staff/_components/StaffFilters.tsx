'use client'

import FilterChip, { ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import { ROLE_LABELS, type StaffRole } from '@/lib/auth'
import { type ChipFilter, chipLabel } from '@/lib/lead-inbox'
import {
  CHANGE_ROLES,
  clearedStaffPage,
  isStaffFiltered,
  STAFF_STATUS_LABELS,
  type StaffPageState,
  type StaffStatus,
} from '@/lib/staff'

const ROLE_OPTIONS = CHANGE_ROLES.map((role) => ({ value: role.value, label: role.label }))
const STATUS_OPTIONS = Object.entries(STAFF_STATUS_LABELS).map(([value, label]) => ({ value, label }))

type StaffFiltersProps = {
  state: StaffPageState
  onChange: (state: StaffPageState, how?: 'push' | 'replace') => void
}

/**
 * The Staff tab's search and its Role and Status chips, each including or excluding several values (spec M2-06
 * AC-3, decision 32). Every change goes back to page 1.
 */
const StaffFilters = ({ state, onChange }: StaffFiltersProps) => {
  const change = (patch: Partial<StaffPageState>, how?: 'push' | 'replace') =>
    onChange({ ...state, ...patch, page: 1 }, how)

  return (
    <form
      role="search"
      aria-label="Filter staff"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <SearchBox
        label="Search staff"
        placeholder="Name, email or phone"
        value={state.q}
        onSearch={(q, how) => change({ q }, how)}
      />
      <FilterChip
        name="Role"
        label={chipLabel('Role', state.role, ROLE_LABELS)}
        searchLabel="Search roles"
        noMatch="No roles match"
        options={ROLE_OPTIONS}
        value={state.role}
        onChange={(role) => change({ role: role as ChipFilter<StaffRole> })}
      />
      <FilterChip
        name="Status"
        label={chipLabel('Status', state.status, STAFF_STATUS_LABELS)}
        searchLabel="Search statuses"
        noMatch="No statuses match"
        options={STATUS_OPTIONS}
        value={state.status}
        onChange={(status) => change({ status: status as ChipFilter<StaffStatus> })}
      />
      {isStaffFiltered(state) && <ClearFilters onClear={() => onChange(clearedStaffPage(state))} />}
    </form>
  )
}

export default StaffFilters
