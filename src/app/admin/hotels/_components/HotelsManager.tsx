'use client'

import { Hotel } from 'lucide-react'
import { useState } from 'react'

import ContentListFrame from '@/app/admin/_components/ContentList/ContentListFrame'
import ContentResults, { type ContentTexts } from '@/app/admin/_components/ContentList/ContentResults'
import { useHotelList } from '@/hooks/use-hotels'
import { NEW_HOTEL_PAGE_LINK } from '@/lib/auth'
import type { ContentListState } from '@/lib/content-list'
import { HOTEL_CHIPS, hotelCountLine, type HotelRow } from '@/lib/hotels'

import ArchiveHotelDialog from './ArchiveHotelDialog'
import HotelFilters from './HotelFilters'
import HotelRows from './HotelRows'

type HotelsManagerProps = {
  initial: ContentListState<typeof HOTEL_CHIPS>
  /** The super admin and operations add, edit and archive; every other staff role only reads (spec M3-04 AC-11). */
  canEdit: boolean
}

const ADD = { label: 'Add hotel', href: NEW_HOTEL_PAGE_LINK }

const TEXTS: ContentTexts = {
  loadError: 'We could not load the hotels',
  noMatch: 'No hotels match',
  noMatchHint: 'Try another search, or clear the filters.',
  none: 'No hotels yet',
  noneHint: 'Add the hotels we book, with their room types and nightly rates.',
  noneIcon: <Hotel />,
  noneArchived: 'No archived hotels',
  noneArchivedHint: 'Hotels you archive show here.',
  archivedNote: 'Archived hotels are off the website and kept for old leads and trips. They cannot be restored yet.',
}

/** The hotels page (spec M3-04 AC-1, AC-2, AC-11, mockup `m3-07` Hotels). */
const HotelsManager = ({ initial, canEdit }: HotelsManagerProps) => {
  const hotels = useHotelList(initial)
  const { state, update, counts } = hotels
  const [archiving, setArchiving] = useState<{ hotel: HotelRow; open: boolean } | null>(null)

  return (
    <>
      <ContentListFrame
        title="Hotels"
        countLine={counts.active === null ? null : hotelCountLine(counts.active)}
        blurb="with their room types and nightly rates. Quotations use these rates."
        add={ADD}
        canEdit={canEdit}
        tab={state.tab}
        counts={counts}
        onTabChange={(tab) => update({ ...state, tab, page: 1 })}
      >
        <HotelFilters state={state} onChange={update} />
        <ContentResults content={hotels} texts={TEXTS} canEdit={canEdit} add={ADD}>
          {(rows) => (
            <HotelRows {...rows} canEdit={canEdit} onArchive={(hotel) => setArchiving({ hotel, open: true })} />
          )}
        </ContentResults>
      </ContentListFrame>
      {archiving && (
        <ArchiveHotelDialog
          hotel={archiving.hotel}
          open={archiving.open}
          onOpenChange={(open) => setArchiving((current) => current && { ...current, open })}
        />
      )}
    </>
  )
}

export default HotelsManager
