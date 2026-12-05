'use client'

import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react'
import { useId, useState } from 'react'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import SwitchCard from '@/app/admin/_components/FormPage/SwitchCard'
import { useSaveItinerary } from '@/hooks/use-trip-content'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { type DayDraft, dayDraftsOf, emptyDay, itineraryBody, MAX_DAYS } from '@/lib/trip-content'
import { dayCountWarning, dayFactsLine, itineraryLength, noDaysLine, type TripDetail } from '@/lib/trips-admin'

import DayDialog from './DayDialog'

type ItineraryDialogProps = { trip: TripDetail; open: boolean; onOpenChange: (open: boolean) => void }

/** The footer's line for each state (mockup `m3-06` "Edit itinerary"). */
const STATUS_LINE = { unchanged: 'No changes yet', changed: 'You have unsaved changes', saving: 'Saving' } as const

const moved = (rows: DayDraft[], from: number, to: number) => {
  const next = [...rows]
  const [row] = next.splice(from, 1)
  next.splice(to, 0, row!)
  return next
}

/**
 * "Edit itinerary" (spec M3-07 AC-2 to AC-5, mockup `m3-06` design D): the days as a list, each edited in its own
 * dialog, moved or deleted here; the Day 0 switch; "Save itinerary" sends the whole list once.
 */
const ItineraryDialog = ({ trip, open, onOpenChange }: ItineraryDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-2xl">
      {open && <ItineraryEditor trip={trip} onOpenChange={onOpenChange} />}
    </DialogContent>
  </Dialog>
)

type Editing = { index: number | null; draft: DayDraft }

const ItineraryEditor = ({ trip, onOpenChange }: Omit<ItineraryDialogProps, 'open'>) => {
  const switchId = useId()
  const [initial] = useState(() => ({ rows: dayDraftsOf(trip), nightBefore: trip.startsNightBefore }))
  const [rows, setRows] = useState(initial.rows)
  const [nightBefore, setNightBefore] = useState(initial.nightBefore)
  const [editing, setEditing] = useState<Editing | null>(null)
  const save = useSaveItinerary(trip.id)
  const changed = nightBefore !== initial.nightBefore || JSON.stringify(rows) !== JSON.stringify(initial.rows)
  const warning = dayCountWarning(rows.length, trip.durationDays, nightBefore)
  const needed = itineraryLength({ durationDays: trip.durationDays, startsNightBefore: nightBefore })
  const firstDay = nightBefore ? 0 : 1
  const status = (save.isPending && 'saving') || (changed && 'changed') || 'unchanged'
  const failure = vendorFailureOf(save.error)

  const done = (row: DayDraft) => {
    const index = editing?.index ?? null
    setRows((current) => (index === null ? [...current, row] : current.map((old, at) => (at === index ? row : old))))
    setEditing(null)
  }
  const submit = () =>
    save.mutate(itineraryBody(rows, nightBefore), {
      onSuccess: ({ data }) => {
        toast.success('Itinerary saved', { description: `${data.length} days, shown on the trip page.` })
        onOpenChange(false)
      },
    })

  return (
    <div className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">Edit itinerary</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
          Day by day, with timed stops. Saved as a whole with one Save.
        </DialogDescription>
      </div>
      <SwitchCard
        id={switchId}
        label="Starts the night before (Day 0)"
        hint="For a trip that leaves at night: the first day is Day 0, as the trip page shows it."
        checked={nightBefore}
        onChange={(event) => setNightBefore(event.target.checked)}
      />
      {warning && (
        <FormAlert className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
          {warning}
        </FormAlert>
      )}
      {rows.length === 0 && <p className="text-sm text-muted-foreground">{noDaysLine(trip)}</p>}
      <ol aria-label="Itinerary, day by day" className="grid divide-y rounded-xl border empty:hidden">
        {rows.map((row, index) => {
          const number = index + firstDay
          return (
            <li
              key={row.key}
              className="flex items-start gap-1 px-4 py-3 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
            >
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{`Day ${number}: ${row.title}`}</p>
                <p className="text-sm text-muted-foreground">{dayFactsLine(row) ?? 'No meals or night set'}</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={`Edit day ${number}`}
                aria-haspopup="dialog"
                onClick={() => setEditing({ index, draft: row })}
              >
                <Pencil aria-hidden="true" />
                Edit
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Move day ${number} up`}
                disabled={index === 0}
                onClick={() => setRows(moved(rows, index, index - 1))}
              >
                <ArrowUp aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Move day ${number} down`}
                disabled={index === rows.length - 1}
                onClick={() => setRows(moved(rows, index, index + 1))}
              >
                <ArrowDown aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Delete day ${number}`}
                className="text-destructive"
                onClick={() => setRows(rows.filter((_, at) => at !== index))}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          )
        })}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          aria-haspopup="dialog"
          disabled={rows.length >= MAX_DAYS + 1 - firstDay}
          onClick={() => setEditing({ index: null, draft: emptyDay(`new-${Date.now()}`) })}
        >
          <Plus aria-hidden="true" />
          Add day
        </Button>
        <p className="text-sm text-muted-foreground">{`${rows.length} of ${needed} days`}</p>
      </div>
      {failure && <FormAlert>{failure}</FormAlert>}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <p aria-live="polite" className="mr-auto text-sm text-muted-foreground">
          {STATUS_LINE[status]}
        </p>
        <Button type="button" variant="ghost" disabled={save.isPending} onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button
          type="button"
          disabled={!changed || Boolean(warning) || save.isPending}
          aria-busy={save.isPending || undefined}
          onClick={submit}
        >
          {save.isPending ? 'Saving' : 'Save itinerary'}
        </Button>
      </div>
      <DayDialog
        draft={editing?.draft}
        dayNumber={(editing?.index ?? rows.length) + firstDay}
        tripTitle={trip.title}
        onDone={done}
        onClose={() => setEditing(null)}
      />
    </div>
  )
}

export default ItineraryDialog
