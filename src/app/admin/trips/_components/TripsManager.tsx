'use client'

import { Route } from 'lucide-react'
import { useState } from 'react'

import ContentListFrame from '@/app/admin/_components/ContentList/ContentListFrame'
import ContentResults, { type ContentTexts } from '@/app/admin/_components/ContentList/ContentResults'
import { useTripList } from '@/hooks/use-admin-trips'
import { NEW_TRIP_PAGE_LINK } from '@/lib/auth'
import type { ContentListState } from '@/lib/content-list'
import { TRIP_CHIPS, tripCountLine, type TripRow } from '@/lib/trips-admin'

import ArchiveTripDialog from './ArchiveTripDialog'
import TripFilters from './TripFilters'
import TripRows from './TripRows'

type TripsManagerProps = {
  initial: ContentListState<typeof TRIP_CHIPS>
  /** The super admin and operations add, edit and archive; every other staff role only reads (spec M3-06 AC-9). */
  canEdit: boolean
}

const ADD = { label: 'Add trip', href: NEW_TRIP_PAGE_LINK }

const TEXTS: ContentTexts = {
  loadError: 'We could not load the trips',
  noMatch: 'No trips match',
  noMatchHint: 'Try another search, or clear the filters.',
  none: 'No trips yet',
  noneHint: 'Add the group trips and private tours we sell, then their itinerary and departures.',
  noneIcon: <Route />,
  noneArchived: 'No archived trips',
  noneArchivedHint: 'Trips you archive show here.',
  archivedNote: 'Archived trips are off the website and kept for old leads and bookings. They cannot be restored yet.',
}

/** The trips page (spec M3-06 AC-1, AC-2, AC-9, mockup `m3-07` Trips). */
const TripsManager = ({ initial, canEdit }: TripsManagerProps) => {
  const trips = useTripList(initial)
  const { state, update, counts } = trips
  const [archiving, setArchiving] = useState<{ trip: TripRow; open: boolean } | null>(null)

  return (
    <>
      <ContentListFrame
        title="Trips"
        countLine={counts.active === null ? null : tripCountLine(counts.active)}
        blurb="with their categories, prices and next departures."
        add={ADD}
        canEdit={canEdit}
        tab={state.tab}
        counts={counts}
        onTabChange={(tab) => update({ ...state, tab, page: 1 })}
      >
        <TripFilters state={state} onChange={update} />
        <ContentResults content={trips} texts={TEXTS} canEdit={canEdit} add={ADD}>
          {(rows) => <TripRows {...rows} canEdit={canEdit} onArchive={(trip) => setArchiving({ trip, open: true })} />}
        </ContentResults>
      </ContentListFrame>
      {archiving && (
        <ArchiveTripDialog
          trip={archiving.trip}
          open={archiving.open}
          onOpenChange={(open) => setArchiving((current) => current && { ...current, open })}
        />
      )}
    </>
  )
}

export default TripsManager
