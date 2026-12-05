'use client'

import { Bus } from 'lucide-react'
import { useState } from 'react'

import ContentListFrame from '@/app/admin/_components/ContentList/ContentListFrame'
import ContentResults, { type ContentTexts } from '@/app/admin/_components/ContentList/ContentResults'
import { useVehicleList } from '@/hooks/use-vehicles'
import { NEW_TRANSPORT_PAGE_LINK } from '@/lib/auth'
import type { ContentListState } from '@/lib/content-list'
import { VEHICLE_CHIPS, vehicleCountLine, type VehicleRow } from '@/lib/vehicles'

import ArchiveVehicleDialog from './ArchiveVehicleDialog'
import VehicleFilters from './VehicleFilters'
import VehicleRows from './VehicleRows'

type VehiclesManagerProps = {
  initial: ContentListState<typeof VEHICLE_CHIPS>
  /** The super admin and operations add, edit and archive; every other staff role only reads (spec M3-05 AC-9). */
  canEdit: boolean
}

const ADD = { label: 'Add vehicle', href: NEW_TRANSPORT_PAGE_LINK }

const TEXTS: ContentTexts = {
  loadError: 'We could not load the vehicles',
  noMatch: 'No vehicles match',
  noMatchHint: 'Try another search, or clear the filters.',
  none: 'No vehicles yet',
  noneHint: 'Add the cars, vans, jeeps, coasters and buses we hire, each with a day rate.',
  noneIcon: <Bus />,
  noneArchived: 'No archived vehicles',
  noneArchivedHint: 'Vehicles you archive show here.',
  archivedNote: 'Archived vehicles are off the website and kept for old leads and trips. They cannot be restored yet.',
}

/** The transport page (spec M3-05 AC-1, AC-2, AC-9, mockup `m3-07` Transport). */
const VehiclesManager = ({ initial, canEdit }: VehiclesManagerProps) => {
  const vehicles = useVehicleList(initial)
  const { state, update, counts } = vehicles
  const [archiving, setArchiving] = useState<{ vehicle: VehicleRow; open: boolean } | null>(null)

  return (
    <>
      <ContentListFrame
        title="Transport"
        countLine={counts.active === null ? null : vehicleCountLine(counts.active)}
        blurb="with their day rates. Quotations use these rates."
        add={ADD}
        canEdit={canEdit}
        tab={state.tab}
        counts={counts}
        onTabChange={(tab) => update({ ...state, tab, page: 1 })}
      >
        <VehicleFilters state={state} onChange={update} />
        <ContentResults content={vehicles} texts={TEXTS} canEdit={canEdit} add={ADD}>
          {(rows) => (
            <VehicleRows {...rows} canEdit={canEdit} onArchive={(vehicle) => setArchiving({ vehicle, open: true })} />
          )}
        </ContentResults>
      </ContentListFrame>
      {archiving && (
        <ArchiveVehicleDialog
          vehicle={archiving.vehicle}
          open={archiving.open}
          onOpenChange={(open) => setArchiving((current) => current && { ...current, open })}
        />
      )}
    </>
  )
}

export default VehiclesManager
