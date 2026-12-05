'use client'

import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'

import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import FormSection from '@/app/admin/_components/FormPage/FormSection'
import { formatCalendarDate, pakistanToday } from '@/lib/format/formatCalendarDate'
import {
  DEPARTURE_STATUS_LABELS,
  departurePrice,
  departuresByDate,
  departuresLine,
  departureWhen,
  seatsTakenText,
  type TripDeparture,
  type TripDetail,
} from '@/lib/trips-admin'

import DepartureDialog from './DepartureDialog'

type DeparturesProps = {
  trip: TripDetail
  /** The super admin and operations add and change; every other staff role only reads (spec M3-07 AC-11). */
  canEdit: boolean
}

const STATUS_VARIANTS = { scheduled: 'success', cancelled: 'outline', completed: 'secondary' } as const

type RowProps = { departure: TripDeparture; trip: TripDetail; onChange?: () => void }

/** One date: its days, seats, price per person and status (mockup `m3-06` Departures). */
const DepartureRow = ({ departure, trip, onChange }: RowProps) => {
  const { price, note } = departurePrice(departure, trip.basePrice)
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 px-6 py-3 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <p className="min-w-0 flex-1 font-semibold">{departureWhen(departure.startDate, trip)}</p>
      <p className="w-28 text-sm text-muted-foreground tabular-nums">{seatsTakenText(departure)}</p>
      <p className="w-40 text-sm tabular-nums">{`${price} ${note}`}</p>
      <Badge variant={STATUS_VARIANTS[departure.status]}>{DEPARTURE_STATUS_LABELS[departure.status]}</Badge>
      {onChange && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-haspopup="dialog"
          aria-label={`Change the ${formatCalendarDate(departure.startDate)} departure`}
          onClick={onChange}
        >
          <Pencil aria-hidden="true" />
        </Button>
      )}
    </li>
  )
}

type Editing = { departure?: TripDeparture }

/**
 * The trip page's Departures card (spec M3-07 AC-7 to AC-10, mockup `m3-06`): every date, past, cancelled and
 * completed too, each added or changed on its own in a dialog. A flexible trip adds none.
 */
const Departures = ({ trip, canEdit }: DeparturesProps) => {
  const [editing, setEditing] = useState<Editing | null>(null)
  const isFlexible = trip.type === 'flexible'
  const departures = departuresByDate(trip)
  const changeWith = (departure: TripDeparture) => (canEdit ? () => setEditing({ departure }) : undefined)

  return (
    <>
      <FormSection
        id="panel-departures"
        title="Departures"
        line="Dates people can join, with their seats. Each departure saves on its own."
        summary={departuresLine(trip, pakistanToday())}
      >
        <div className="grid gap-4">
          {isFlexible && (
            <p className="text-sm text-muted-foreground">
              A flexible trip has no fixed departures. Change the trip type to Scheduled or Both in Details to add
              dates.
            </p>
          )}
          {departures.length === 0 && !isFlexible && (
            <p className="text-sm text-muted-foreground">No departures yet. Add the dates people can join.</p>
          )}
          <ol aria-label="Departures, by date" className="-mx-6 divide-y border-y empty:hidden">
            {departures.map((departure) => (
              <DepartureRow key={departure.id} departure={departure} trip={trip} onChange={changeWith(departure)} />
            ))}
          </ol>
          {canEdit && !isFlexible && (
            <Button
              type="button"
              variant="outline"
              aria-haspopup="dialog"
              className="w-fit"
              onClick={() => setEditing({})}
            >
              <Plus aria-hidden="true" />
              Add departure
            </Button>
          )}
        </div>
      </FormSection>
      {canEdit && (
        <DepartureDialog
          trip={trip}
          open={editing !== null}
          departure={editing?.departure}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}

export default Departures
