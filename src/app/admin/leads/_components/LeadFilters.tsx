'use client'

import FilterChip, { type ChipOptions, ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import type { components } from '@/lib/api/generated/schema'
import { ROLE_LABELS } from '@/lib/auth'
import {
  type ChipFilter,
  type ChipKey,
  chipLabel,
  clearedInbox,
  isFiltered,
  type LeadInboxState,
  type StatusTab,
  statusTabOf,
  withStatusTab,
} from '@/lib/lead-inbox'
import {
  FINISHED_LEAD_STATUSES,
  LEAD_REQUEST_TYPE_LABELS,
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_ITEMS,
  type LeadStatus,
  OPEN_LEAD_STATUSES,
} from '@/lib/leads'

import MoreFiltersDialog, { type MoreFilters } from './MoreFiltersDialog'

type StaffOption = components['schemas']['StaffOptionDto']

const TABS: { tab: StatusTab; label: string }[] = [
  { tab: 'open', label: 'Open' },
  { tab: 'new', label: 'New' },
  { tab: 'finished', label: 'Finished' },
  { tab: 'all', label: 'All' },
]

const optionsOf = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }))
const statusGroup = (label: string, statuses: readonly LeadStatus[]) => ({
  label,
  options: statuses.map((status) => ({ value: status, label: LEAD_STATUS_ITEMS[status].label })),
})
const STATUS_OPTIONS = [statusGroup('Open', OPEN_LEAD_STATUSES), statusGroup('Finished', FINISHED_LEAD_STATUSES)]
const STATUS_LABELS = Object.fromEntries(Object.entries(LEAD_STATUS_ITEMS).map(([key, item]) => [key, item.label]))

type LeadFiltersProps = {
  state: LeadInboxState
  onChange: (state: LeadInboxState, how?: 'push' | 'replace') => void
  canAssign: boolean
  staff: StaffOption[]
}

/**
 * The inbox filters (spec M2-05 AC-3 to AC-5, mockup `m2-09` design A): the status tabs, "Clear filters", the search,
 * the four include or exclude chips and "More filters". Every change goes back to page 1.
 */
const LeadFilters = ({ state, onChange, canAssign, staff }: LeadFiltersProps) => {
  const tab = statusTabOf(state)
  const change = (patch: Partial<LeadInboxState>, how?: 'push' | 'replace') =>
    onChange({ ...state, ...patch, page: 1 }, how)
  const assigneeLabels = {
    me: 'Me',
    none: 'Unassigned',
    ...Object.fromEntries(staff.map((person) => [person.id, person.name])),
  }
  const assigneeOptions: ChipOptions = [
    { value: 'me', label: 'Me' },
    { value: 'none', label: 'Unassigned' },
    ...staff.map((person) => ({ value: person.id, label: person.name, hint: ROLE_LABELS[person.role] })),
  ]

  const chip = (key: ChipKey, name: string, labels: Record<string, string>, options: ChipOptions, plural: string) => (
    <FilterChip
      name={name}
      label={chipLabel(name, state[key], labels)}
      searchLabel={`Search ${plural}`}
      noMatch={`No ${plural} match`}
      options={options}
      value={state[key]}
      onChange={(value) => change({ [key]: value as ChipFilter })}
    />
  )

  return (
    <form role="search" aria-label="Filter leads" onSubmit={(event) => event.preventDefault()} className="border-b">
      <div className="flex items-center justify-between gap-4 border-b px-4">
        <div role="group" aria-label="Status" className="flex scrollbar-none gap-6 overflow-x-auto">
          {TABS.map((item) => (
            <button
              key={item.tab}
              type="button"
              aria-pressed={tab === item.tab}
              onClick={() => onChange(withStatusTab(state, item.tab))}
              className="relative min-h-12 shrink-0 cursor-pointer px-1 text-sm font-semibold text-muted-foreground transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary after:opacity-0 after:transition-opacity hover:text-foreground aria-pressed:text-foreground aria-pressed:after:opacity-100 motion-reduce:transition-none"
            >
              {item.label}
            </button>
          ))}
        </div>
        {isFiltered(state) && <ClearFilters onClear={() => onChange(clearedInbox(state))} />}
      </div>
      <div className="flex flex-wrap items-center gap-2 p-4">
        <SearchBox
          label="Search leads"
          placeholder="Name, phone or TV number"
          value={state.q}
          onSearch={(q, how) => change({ q }, how)}
        />
        {chip('status', 'Status', STATUS_LABELS, STATUS_OPTIONS, 'statuses')}
        {canAssign && chip('assignee', 'Assigned to', assigneeLabels, assigneeOptions, 'team')}
        {chip('source', 'Source', LEAD_SOURCE_LABELS, optionsOf(LEAD_SOURCE_LABELS), 'sources')}
        {chip('requestType', 'Request', LEAD_REQUEST_TYPE_LABELS, optionsOf(LEAD_REQUEST_TYPE_LABELS), 'requests')}
        <MoreFiltersDialog value={state} onApply={(more: MoreFilters) => change(more)} />
      </div>
    </form>
  )
}

export default LeadFilters
