'use client'

import FilterChip, { type ChipOptions, ClearFilters } from '@/app/_components/shared/FilterChip'
import { Combobox } from '@/app/_components/shared/form/ComboboxField'
import SearchBox from '@/app/_components/shared/SearchBox'
import SegmentedControl from '@/app/_components/shared/SegmentedControl'
import { Button } from '@/app/_components/ui/button'
import { useTripOptions } from '@/hooks/use-admin-trips'
import type { components } from '@/lib/api/generated/schema'
import { ROLE_LABELS } from '@/lib/auth'
import {
  type ChipFilter,
  type ChipKey,
  chipLabel,
  clearedInbox,
  isFiltered,
  type LeadInboxState,
  SORT_OPTIONS,
  sortFromValue,
  sortValueOf,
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

import { X } from 'lucide-react'

import MoreFiltersDialog, { type MoreFilters } from './MoreFiltersDialog'

type StaffOption = components['schemas']['StaffOptionDto']

const TABS: { value: StatusTab; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'new', label: 'New' },
  { value: 'finished', label: 'Finished' },
  { value: 'all', label: 'All' },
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
 * The inbox toolbar, the same on the table and the board (spec M2-05 AC-3 to AC-6, M4-01 AC-12; mockups `m2-09` and
 * `m4-01`): the status views and the sort, then the search, the four include or exclude chips, "More filters" and
 * "Clear filters". On the table the sort leaves from 1280 px, where the column headers sort. Every change goes back
 * to page 1.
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

  const { trips, failed, retry } = useTripOptions()
  const tripLabels = { none: 'No trip chosen', ...Object.fromEntries(trips.map((trip) => [trip.id, trip.title])) }
  const tripOptions: ChipOptions = [
    { value: 'none', label: 'No trip chosen' },
    ...trips.map((trip) => ({ value: trip.id, label: trip.title })),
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
    <form role="search" aria-label="Filter leads" onSubmit={(event) => event.preventDefault()} className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          label="Status"
          options={TABS}
          value={tab}
          onChange={(next) => onChange(withStatusTab(state, next))}
        />
        <div data-view={state.view} className="data-[view=table]:xl:hidden">
          <Combobox
            label="Sort"
            options={SORT_OPTIONS}
            value={sortValueOf(state.sort)}
            onChange={(value) => change({ sort: sortFromValue(value) })}
            control={{ 'aria-label': 'Sort' }}
            className="h-11 w-auto rounded-full px-4 text-sm font-semibold"
          />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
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
        {failed && <TripsFailed onRetry={retry} />}
        {!failed && chip('trip', 'Trip', tripLabels, tripOptions, 'trips')}
        <MoreFiltersDialog value={state} onApply={(more: MoreFilters) => change(more)} />
        <ExactCity value={state.cityIs} onRemove={() => change({ cityIs: { values: [], mode: 'include' } })} />
        {isFiltered(state) && <ClearFilters onClear={() => onChange(clearedInbox(state))} />}
      </div>
    </form>
  )
}

/** In place of the Trip chip when the trips could not load (spec M4-08 Error behavior). */
const TripsFailed = ({ onRetry }: { onRetry: () => void }) => (
  <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
    Could not load trips
    <Button type="button" variant="link" size="sm" onClick={onRetry}>
      Try again
    </Button>
  </span>
)

/**
 * The exact city a dashboard link set (spec M4-08 AC-11): "City: Lahore", or "Other cities" for the top cities
 * excluded. Only removable; the "Customer's city" box in More filters stays "contains".
 */
const ExactCity = ({ value, onRemove }: { value: ChipFilter; onRemove: () => void }) => {
  const [first] = value.values
  if (!first) return null
  const city = first === 'none' ? 'No city given' : first
  const label = value.mode === 'exclude' ? 'Other cities' : `City: ${city}`
  return (
    <Button type="button" variant="secondary" size="sm" aria-label={`Remove ${label}`} onClick={onRemove}>
      {label}
      <X aria-hidden="true" />
    </Button>
  )
}

export default LeadFilters
