'use client'

import FilterChip, { ClearFilters } from '@/app/_components/shared/FilterChip'
import SearchBox from '@/app/_components/shared/SearchBox'
import { Badge } from '@/app/_components/ui/badge'
import ContentResults, { type ContentTexts } from '@/app/admin/_components/ContentList/ContentResults'
import { useBookingRequestList } from '@/hooks/use-admin-booking-requests'
import { BOOKING_STATUS_BADGES } from '@/lib/account'
import { canSee, type Role } from '@/lib/auth'
import { BOOKING_KIND_NAMES, BOOKING_REQUEST_CHIPS } from '@/lib/booking-request'
import { clearedContentList, type ContentListState, isContentFiltered, setOpenIdInUrl } from '@/lib/content-list'
import { chipLabel } from '@/lib/lead-inbox'
import { CalendarCheck, Eye } from 'lucide-react'
import { useState } from 'react'

import BookingRequestRows from './BookingRequestRows'
import BookingRequestSheet from './BookingRequestSheet'

type State = ContentListState<typeof BOOKING_REQUEST_CHIPS>

const STATUS_LABELS = Object.fromEntries(
  Object.entries(BOOKING_STATUS_BADGES).map(([key, badge]) => [key, badge.label]),
)
const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))
const KIND_OPTIONS = Object.entries(BOOKING_KIND_NAMES).map(([value, label]) => ({ value, label }))

const TEXTS: ContentTexts = {
  loadError: 'We could not load the booking requests',
  noMatch: 'No requests match',
  noMatchHint: 'Try another search, or clear the filters.',
  none: 'No booking requests yet',
  noneHint:
    'Signed-in customers send them with "Request booking" on a trip, hotel or vehicle page. New ones show here at once.',
  noneIcon: <CalendarCheck />,
}

type FiltersProps = { state: State; onChange: (state: State, how?: 'push' | 'replace') => void }

/** The search (number, name, email or phone) and the Status and Kind chips, each including or excluding (AC-3). */
const BookingFilters = ({ state, onChange }: FiltersProps) => {
  const change = (patch: Partial<State>, how?: 'push' | 'replace') => onChange({ ...state, ...patch, page: 1 }, how)
  const { status, kind } = state.chips
  return (
    <form
      role="search"
      aria-label="Filter booking requests"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <SearchBox
        label="Search booking requests"
        placeholder="Number, name, email or phone"
        value={state.q}
        onSearch={(q, how) => change({ q }, how)}
      />
      <FilterChip
        name="Status"
        label={chipLabel('Status', status, STATUS_LABELS)}
        searchLabel="Search statuses"
        noMatch="No statuses match"
        options={STATUS_OPTIONS}
        value={status}
        onChange={(chip) => change({ chips: { ...state.chips, status: chip } })}
      />
      <FilterChip
        name="Kind"
        label={chipLabel('Kind', kind, BOOKING_KIND_NAMES)}
        searchLabel="Search kinds"
        noMatch="No kinds match"
        options={KIND_OPTIONS}
        value={kind}
        onChange={(chip) => change({ chips: { ...state.chips, kind: chip } })}
      />
      {isContentFiltered(state) && <ClearFilters onClear={() => onChange(clearedContentList(state))} />}
    </form>
  )
}

type BookingRequestsListProps = { initial: State; role: Role; openId?: string | null }

/**
 * `/admin/bookings` (spec M5-06 AC-2 to AC-4, AC-9, AC-10, mockup `m5-06`): every request, newest first, with the
 * waiting count; a row opens its side sheet. Accounts only read.
 */
const BookingRequestsList = ({ initial, role, openId = null }: BookingRequestsListProps) => {
  const bookings = useBookingRequestList(initial)
  const { state, update, waiting } = bookings
  const [open, setOpen] = useState(openId)
  const show = (id: string | null) => {
    setOpen(id)
    setOpenIdInUrl(id)
  }

  return (
    <>
      <div>
        <h1 className="flex flex-wrap items-center gap-3 text-h2">
          Booking requests
          {!canSee(role, 'booking-requests-editing') && (
            <Badge variant="secondary">
              <Eye aria-hidden="true" />
              Read only
            </Badge>
          )}
        </h1>
        {waiting !== undefined && (
          <p className="mt-2 text-muted-foreground">
            <strong className="font-semibold text-foreground">{waiting} waiting</strong> · newest first. Customers send
            these from a trip, hotel or vehicle page; confirm on WhatsApp or by phone, then here.
          </p>
        )}
      </div>
      <div className="mt-6 rounded-2xl border bg-card text-card-foreground shadow-sm">
        <BookingFilters state={state} onChange={update} />
        <ContentResults content={bookings} texts={TEXTS} canEdit={false} add={{ label: '', href: '' }}>
          {(rows) => <BookingRequestRows {...rows} onOpen={show} />}
        </ContentResults>
      </div>
      {open && <BookingRequestSheet key={open} id={open} role={role} onClose={() => show(null)} />}
    </>
  )
}

export default BookingRequestsList
