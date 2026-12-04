'use client'

import { Mountain } from 'lucide-react'
import { useState } from 'react'

import ContentListFrame from '@/app/admin/_components/ContentList/ContentListFrame'
import ContentResults, { type ContentTexts } from '@/app/admin/_components/ContentList/ContentResults'
import { useDestinationList } from '@/hooks/use-destinations'
import { NEW_DESTINATION_PAGE_LINK } from '@/lib/auth'
import type { ContentListState } from '@/lib/content-list'
import { DESTINATION_CHIPS, destinationCountLine, type DestinationRow } from '@/lib/destinations'

import ArchiveDestinationDialog from './ArchiveDestinationDialog'
import DestinationFilters from './DestinationFilters'
import DestinationRows from './DestinationRows'

type DestinationsManagerProps = {
  initial: ContentListState<typeof DESTINATION_CHIPS>
  /** The super admin and operations add, edit and archive; every other staff role only reads (spec M3-03 AC-12). */
  canEdit: boolean
}

const ADD = { label: 'Add destination', href: NEW_DESTINATION_PAGE_LINK }

const TEXTS: ContentTexts = {
  loadError: 'We could not load the destinations',
  noMatch: 'No destinations match',
  noMatchHint: 'Try another search, or clear the filters.',
  none: 'No destinations yet',
  noneHint:
    'Add the valleys and towns we take people to. Each needs a summary, a description and a photo before it is published.',
  noneIcon: <Mountain />,
  noneArchived: 'No archived destinations',
  noneArchivedHint: 'Destinations you archive show here.',
  archivedNote:
    'Archived destinations are off the website and kept for old leads and trips. They cannot be restored yet.',
}

/** The destinations page (spec M3-03 AC-1 to AC-3, AC-12, mockup `m3-07`). */
const DestinationsManager = ({ initial, canEdit }: DestinationsManagerProps) => {
  const destinations = useDestinationList(initial)
  const { state, update, counts } = destinations
  const [archiving, setArchiving] = useState<{ destination: DestinationRow; open: boolean } | null>(null)

  return (
    <>
      <ContentListFrame
        title="Destinations"
        countLine={counts.active === null ? null : destinationCountLine(counts.active)}
        blurb="in the order the website shows them. Drafts stay off the website."
        add={ADD}
        canEdit={canEdit}
        tab={state.tab}
        counts={counts}
        onTabChange={(tab) => update({ ...state, tab, page: 1 })}
      >
        <DestinationFilters state={state} onChange={update} />
        <ContentResults content={destinations} texts={TEXTS} canEdit={canEdit} add={ADD}>
          {(rows) => (
            <DestinationRows
              {...rows}
              canEdit={canEdit}
              onArchive={(destination) => setArchiving({ destination, open: true })}
            />
          )}
        </ContentResults>
      </ContentListFrame>
      {archiving && (
        <ArchiveDestinationDialog
          destination={archiving.destination}
          open={archiving.open}
          onOpenChange={(open) => setArchiving((current) => current && { ...current, open })}
        />
      )}
    </>
  )
}

export default DestinationsManager
