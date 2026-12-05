'use client'

import { Check, X } from 'lucide-react'
import { type ReactNode, useState } from 'react'

import FormSection from '@/app/admin/_components/FormPage/FormSection'
import { inclusionListsOf } from '@/lib/trip-content'
import { inclusionsLine, type TripDetail } from '@/lib/trips-admin'

import InclusionsDialog from './InclusionsDialog'

type InclusionsProps = {
  trip: TripDetail
  /** The super admin and operations edit; every other staff role only reads (spec M3-07 AC-11). */
  canEdit: boolean
}

const LineList = ({ name, lines, icon }: { name: string; lines: string[]; icon: ReactNode }) => (
  <div className="grid content-start gap-2">
    <h3 className="font-sans text-base font-semibold">{name}</h3>
    {lines.length === 0 && <p className="text-sm text-muted-foreground">None yet</p>}
    <ul aria-label={name} className="grid gap-1.5 text-sm empty:hidden">
      {lines.map((line) => (
        <li key={line} className="flex items-start gap-2">
          {icon}
          {line}
        </li>
      ))}
    </ul>
  </div>
)

/** The read view: the two lists side by side, in the order shown on the trip page (spec M3-07 AC-6). */
const InclusionsView = ({ trip }: { trip: TripDetail }) => {
  if (trip.inclusions.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nothing added yet. Add what the price covers, and what it does not.
      </p>
    )
  }
  const lists = inclusionListsOf(trip)
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <LineList
        name="Included"
        lines={lists.included}
        icon={<Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />}
      />
      <LineList
        name="Not included"
        lines={lists.excluded}
        icon={<X aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
      />
    </div>
  )
}

/** The trip page's Included and not included card and its dialog (spec M3-07 AC-6, mockup `m3-06`). */
const Inclusions = ({ trip, canEdit }: InclusionsProps) => {
  const [isOpen, setOpen] = useState(false)
  return (
    <>
      <FormSection
        id="panel-inclusions"
        title="Included and not included"
        line="What the price covers, and what it does not."
        summary={inclusionsLine(trip.inclusions)}
        onEdit={canEdit ? () => setOpen(true) : undefined}
      >
        <InclusionsView trip={trip} />
      </FormSection>
      {canEdit && <InclusionsDialog trip={trip} open={isOpen} onOpenChange={setOpen} />}
    </>
  )
}

export default Inclusions
