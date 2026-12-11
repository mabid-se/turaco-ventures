'use client'

import { Check, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import ErrorState from '@/app/_components/shared/ErrorState'
import FormAlert from '@/app/_components/shared/FormAlert'
import PersonAvatar from '@/app/_components/shared/PersonAvatar'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/app/_components/ui/dialog'
import { Input } from '@/app/_components/ui/input'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { useReplaceTripRunStaff, useTripRunStaffOptions } from '@/hooks/use-trip-run-staff'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { isOnTripRun, pickerPeople, type StaffMember } from '@/lib/trip-run-staff'
import type { TripRun } from '@/lib/trip-runs'
import { SHEET_DIALOG } from '@/lib/utils'

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((id) => b.includes(id))

/** "3 people are on this trip run." for the toast. */
const STAFF_COUNT: Record<string, (count: number) => string> = {
  0: () => 'Nobody is on this trip run.',
  1: () => '1 person is on this trip run.',
  many: (count) => `${count} people are on this trip run.`,
}
const staffCount = (count: number) => (STAFF_COUNT[count] ?? STAFF_COUNT.many!)(count)

type PersonRowProps = { person: StaffMember; ticked: boolean; isYou: boolean; onToggle: () => void }

/** One tick box. An inactive person may stay, but once unticked cannot be ticked again (AC-3, API M6-01b AC-3). */
const PersonRow = ({ person, ticked, isYou, onToggle }: PersonRowProps) => (
  <li>
    <label className="group/opt flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2.5 py-1.5 transition-colors hover:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring has-disabled:cursor-not-allowed has-disabled:opacity-60 motion-reduce:transition-none">
      <input
        type="checkbox"
        aria-label={person.name}
        checked={ticked}
        disabled={!person.active && !ticked}
        onChange={onToggle}
        className="sr-only"
      />
      <span className="grid size-4 shrink-0 place-items-center rounded border border-input transition-colors group-has-checked/opt:border-primary group-has-checked/opt:bg-primary group-has-checked/opt:text-primary-foreground motion-reduce:transition-none">
        <Check aria-hidden="true" className="size-3 opacity-0 group-has-checked/opt:opacity-100" />
      </span>
      <PersonAvatar person={person} size="xs" />
      <span className="min-w-0 flex-1">
        <span className="font-semibold">{person.name}</span>
        {isYou && <span className="text-sm text-muted-foreground"> (you)</span>}
        {!person.active && (
          <span className="block text-sm text-muted-foreground">
            Inactive: can stay, cannot be added again once removed
          </span>
        )}
      </span>
    </label>
  </li>
)

const LoadingRows = () => (
  <ul aria-label="Loading the staff list" aria-busy="true" className="grid gap-1">
    {[1, 2, 3, 4].map((row) => (
      <li key={row} className="flex items-center gap-3 px-2.5 py-2">
        <Skeleton className="size-4" />
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-4 w-40 max-w-full" />
      </li>
    ))}
  </ul>
)

type PickerProps = { run: TripRun; userId: string; isOperations: boolean; onClose: () => void }

/** The picker's body, mounted only while open, so it starts from the run's people each time. */
const PickerForm = ({ run, userId, isOperations, onClose }: PickerProps) => {
  const options = useTripRunStaffOptions()
  const replace = useReplaceTripRunStaff(run.id)
  const onRun = run.staff.map((person) => person.id)
  const [ticked, setTicked] = useState(onRun)
  const [search, setSearch] = useState('')
  const toggle = (id: string) =>
    setTicked((now) => (now.includes(id) ? now.filter((each) => each !== id) : [...now, id]))
  const find = search.trim().toLowerCase()
  const people = pickerPeople(run, options.data?.data ?? []).filter((person) =>
    person.name.toLowerCase().includes(find),
  )
  const isYou = (person: StaffMember) => isOperations && person.id === userId
  // AC-5 (Q3 A): operations on the run who untick themselves lose its expenses and summary.
  const leaving = isOperations && isOnTripRun(run, userId) && !ticked.includes(userId)
  const failure = vendorFailureOf(replace.error)
  const save = () =>
    replace.mutate(ticked, {
      onSuccess: (saved) => {
        toast.success('Staff updated', { description: staffCount(saved.staff.length) })
        onClose()
      },
    })

  const list = () => {
    if (options.isError) {
      return (
        <ErrorState
          title="We could not load the staff list"
          message="We could not reach the server. Please try again in a minute."
          onRetry={() => void options.refetch()}
        />
      )
    }
    if (options.isPending) return <LoadingRows />
    if (people.length === 0)
      return <p className="py-6 text-center text-sm text-muted-foreground">No operations staff match</p>
    return (
      <ul aria-label="Operations staff" className="grid gap-0.5">
        {people.map((person) => (
          <PersonRow
            key={person.id}
            person={person}
            ticked={ticked.includes(person.id)}
            isYou={isYou(person)}
            onToggle={() => toggle(person.id)}
          />
        ))}
      </ul>
    )
  }

  return (
    <>
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">Change staff</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
          {`${run.title}. Only active operations staff can be added.`}
        </DialogDescription>
      </div>
      <Input
        type="search"
        aria-label="Search by name"
        placeholder="Search by name"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="rounded-full"
      />
      {leaving && (
        <p className="flex items-start gap-2 rounded-md bg-warning/10 p-3 text-sm transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
          <span>
            <strong className="block font-semibold">You are removing yourself</strong>
            <span>You will lose access to this run&apos;s expenses and summary</span>
          </span>
        </p>
      )}
      {list()}
      {failure && <FormAlert>{failure}</FormAlert>}
      <DialogFooter className="gap-2 border-t pt-4">
        <Button type="button" variant="ghost" disabled={replace.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="button"
          disabled={replace.isPending || sameList(ticked, onRun)}
          aria-busy={replace.isPending || undefined}
          onClick={save}
        >
          {replace.isPending ? 'Saving…' : 'Save staff'}
        </Button>
      </DialogFooter>
    </>
  )
}

type StaffPickerProps = PickerProps & { open: boolean }

/** "Change staff" (spec M6-09 AC-3 to AC-5, mockup `m6-02`): tick the operations people on the run, then save once. */
const StaffPicker = ({ open, onClose, ...picker }: StaffPickerProps) => (
  <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
    <DialogContent className={SHEET_DIALOG}>{open && <PickerForm {...picker} onClose={onClose} />}</DialogContent>
  </Dialog>
)

export default StaffPicker
