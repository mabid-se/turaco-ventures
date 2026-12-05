'use client'

import { useState } from 'react'

import MarkdownText from '@/app/_components/shared/MarkdownText'
import FormSection from '@/app/admin/_components/FormPage/FormSection'
import { formatClockTime } from '@/lib/format/formatClockTime'
import { dayFactsLine, dayHeading, itineraryLine, noDaysLine, type TripDay, type TripDetail } from '@/lib/trips-admin'

import ItineraryDialog from './ItineraryDialog'

type ItineraryProps = {
  trip: TripDetail
  /** The super admin and operations edit; every other staff role only reads (spec M3-07 AC-11). */
  canEdit: boolean
}

const DayView = ({ day }: { day: TripDay }) => {
  const facts = dayFactsLine(day)
  return (
    <li className="grid gap-2 px-6 py-4">
      <p className="font-semibold">{dayHeading(day.dayNumber, day.title)}</p>
      <MarkdownText text={day.details} className="text-sm text-muted-foreground" />
      {day.stops.length > 0 && (
        <ul aria-label={`Day ${day.dayNumber} stops`} className="grid gap-1 text-sm">
          {day.stops.map((stop) => (
            <li key={stop.id} className="flex gap-3">
              <span className="w-20 shrink-0 font-semibold text-muted-foreground tabular-nums">
                {formatClockTime(stop.time)}
              </span>
              <span>{stop.label}</span>
            </li>
          ))}
        </ul>
      )}
      {facts && <p className="text-sm text-muted-foreground">{facts}</p>}
    </li>
  )
}

/** The Itinerary read view: each day with its details, timed stops and facts (spec M3-07 AC-1). */
const ItineraryView = ({ trip }: { trip: TripDetail }) => {
  if (trip.days.length === 0) return <p className="text-sm text-muted-foreground">{noDaysLine(trip)}</p>
  return (
    <ol aria-label="Days" className="-m-6 divide-y">
      {trip.days.map((day) => (
        <DayView key={day.id} day={day} />
      ))}
    </ol>
  )
}

/** The trip page's Itinerary card and its "Edit itinerary" dialog (spec M3-07 AC-1 to AC-5, mockup `m3-06` D). */
const Itinerary = ({ trip, canEdit }: ItineraryProps) => {
  const [isOpen, setOpen] = useState(false)
  return (
    <>
      <FormSection
        id="panel-itinerary"
        title="Itinerary"
        line="Day by day, with timed stops. Saved as a whole with one Save."
        summary={itineraryLine(trip)}
        onEdit={canEdit ? () => setOpen(true) : undefined}
      >
        <ItineraryView trip={trip} />
      </FormSection>
      {canEdit && <ItineraryDialog trip={trip} open={isOpen} onOpenChange={setOpen} />}
    </>
  )
}

export default Itinerary
