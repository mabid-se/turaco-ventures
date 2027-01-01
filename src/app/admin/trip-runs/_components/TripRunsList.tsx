'use client'

import { Compass, Eye, Plus } from 'lucide-react'
import Link from 'next/link'

import DateRangeChip from '@/app/_components/shared/DateRangeChip'
import FilterChip, { type ChipOptions, ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import ContentResults, { type ContentTexts } from '@/app/admin/_components/ContentList/ContentResults'
import { useTripRunStaffOptions } from '@/hooks/use-trip-run-staff'
import { useTripRunList } from '@/hooks/use-trip-runs'
import { canSee, NEW_TRIP_RUN_PAGE_LINK, type Role } from '@/lib/auth'
import { clearedContentList, type ContentListState, isContentFiltered } from '@/lib/content-list'
import { chipLabel } from '@/lib/lead-inbox'
import { TRIP_RUN_CHIPS, TRIP_RUN_STATUS_ITEMS, tripRunPresets } from '@/lib/trip-runs'
import { countLabel } from '@/lib/utils'

import TripRunRows from './TripRunRows'

type State = ContentListState<typeof TRIP_RUN_CHIPS>

const STATUS_LABELS = Object.fromEntries(Object.entries(TRIP_RUN_STATUS_ITEMS).map(([key, item]) => [key, item.label]))
const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))
const NO_RANGE = { from: '', to: '' }

const TEXTS: ContentTexts = {
  loadError: 'We could not load the trip runs',
  noMatch: 'No trip runs match',
  noMatchHint: 'Try another search, or clear the filters.',
  none: 'No trip runs yet',
  noneHint:
    'A trip run starts from an accepted quotation, a departure, or from scratch. Its expenses and payments are recorded on it.',
  noneIcon: <Compass />,
}

/**
 * The Staff chip (spec M6-09 AC-7, Q2 B): "Me" for operations (only operations can be on a run), "Nobody", and the
 * active operations people, for every staff role.
 */
function useStaffChip(role: Role) {
  const people = useTripRunStaffOptions().data?.data ?? []
  const labels: Record<string, string> = {
    me: 'Me',
    none: 'Nobody',
    ...Object.fromEntries(people.map((person) => [person.id, person.name])),
  }
  const options: ChipOptions = [
    ...(role === 'operations' ? [{ value: 'me', label: 'Me' }] : []),
    { value: 'none', label: 'Nobody' },
    ...people.map((person) => ({ value: person.id, label: person.name })),
  ]
  return { labels, options }
}

type FiltersProps = {
  state: State
  role: Role
  today: string
  onChange: (state: State, how?: 'push' | 'replace') => void
}

/** The search (title or customer), the Status and Staff chips with Include and Exclude, and the start-date range (AC-3). */
const TripRunFilters = ({ state, role, today, onChange }: FiltersProps) => {
  const change = (patch: Partial<State>, how?: 'push' | 'replace') => onChange({ ...state, ...patch, page: 1 }, how)
  const { status, staff } = state.chips
  const staffChip = useStaffChip(role)
  return (
    <form
      role="search"
      aria-label="Filter trip runs"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <SearchBox
        label="Search trip runs"
        placeholder="Number, title or customer"
        value={state.q}
        onSearch={(q, how) => change({ q }, how)}
      />
      <FilterChip
        name="Status"
        label={chipLabel('Status', status, STATUS_LABELS)}
        searchLabel="Search statuses"
        noMatch="No matches"
        options={STATUS_OPTIONS}
        value={status}
        onChange={(chip) => change({ chips: { ...state.chips, status: chip } })}
      />
      <FilterChip
        name="Staff"
        label={chipLabel('Staff', staff, staffChip.labels)}
        searchLabel="Search staff"
        noMatch="No matches"
        options={staffChip.options}
        value={staff}
        onChange={(chip) => change({ chips: { ...state.chips, staff: chip } })}
      />
      <DateRangeChip
        name="Start date"
        summary="Runs starting"
        value={state.range ?? NO_RANGE}
        month={today}
        presets={tripRunPresets(today)}
        onChange={(range) => change({ range })}
      />
      {isContentFiltered(state) && <ClearFilters onClear={() => onChange(clearedContentList(state))} />}
    </form>
  )
}

const NewTripRunButton = () => (
  <Button asChild>
    <Link href={NEW_TRIP_RUN_PAGE_LINK}>
      <Plus aria-hidden="true" />
      New trip run
    </Link>
  </Button>
)

type TripRunsListProps = { initial: State; role: Role; today: string }

/**
 * `/admin/trip-runs` (spec M6-01 AC-2, AC-3, AC-11, mockup `m6-01`): every run, latest start first. The super admin and
 * operations start runs; admin, sales and accounts only read.
 */
const TripRunsList = ({ initial, role, today }: TripRunsListProps) => {
  const runs = useTripRunList(initial)
  const { state, update, list } = runs
  const total = list.data?.meta.total
  const canWrite = canSee(role, 'trip-run-editing')

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-h2">Trip runs</h1>
            {!canWrite && (
              <Badge variant="secondary">
                <Eye aria-hidden="true" />
                Read only
              </Badge>
            )}
          </div>
          {total !== undefined && (
            <p className="mt-2 text-muted-foreground">
              <strong className="font-semibold text-foreground">{countLabel(total, 'trip run')}</strong> · latest start
              first. A trip run is a trip that is really happening; its expenses and payments live on its page.
            </p>
          )}
        </div>
        {canWrite && <NewTripRunButton />}
      </div>
      <div className="mt-6 rounded-2xl border bg-card text-card-foreground shadow-sm">
        <TripRunFilters state={state} role={role} today={today} onChange={update} />
        <ContentResults
          content={runs}
          texts={TEXTS}
          canEdit={canWrite}
          add={{ label: 'New trip run', href: NEW_TRIP_RUN_PAGE_LINK }}
        >
          {(rows) => <TripRunRows {...rows} />}
        </ContentResults>
      </div>
    </>
  )
}

export default TripRunsList
