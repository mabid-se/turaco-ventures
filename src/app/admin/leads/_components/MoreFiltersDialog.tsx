'use client'

import DateField from '@/app/_components/shared/form/DateField'
import { Button } from '@/app/_components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from '@/app/_components/ui/dialog'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import type { LeadInboxState } from '@/lib/lead-inbox'
import { SlidersHorizontal } from 'lucide-react'
import { useId, useState } from 'react'

export type MoreFilters = Pick<
  LeadInboxState,
  'city' | 'destination' | 'createdFrom' | 'createdTo' | 'travelFrom' | 'travelTo'
>

const NONE: MoreFilters = { city: '', destination: '', createdFrom: '', createdTo: '', travelFrom: '', travelTo: '' }

const DATES = [
  { key: 'createdFrom', label: 'Received from' },
  { key: 'createdTo', label: 'Received to' },
  { key: 'travelFrom', label: 'Expected from' },
  { key: 'travelTo', label: 'Expected to' },
] as const

type MoreFiltersDialogProps = { value: MoreFilters; onApply: (value: MoreFilters) => void }

/**
 * "More filters" (spec M2-05 UI states, mockup `m2-09` design A): the customer's city, the destination and the
 * received and expected days, in a dialog. Nothing is asked of the API until "Show leads".
 */
const MoreFiltersDialog = ({ value, onApply }: MoreFiltersDialogProps) => {
  const [isOpen, setOpen] = useState(false)
  const [draft, setDraft] = useState(value)
  const cityId = useId()
  const destinationId = useId()
  const set = (change: Partial<MoreFilters>) => setDraft((current) => ({ ...current, ...change }))

  const openChange = (next: boolean) => {
    setOpen(next)
    if (next) setDraft(value)
  }
  const apply = () => {
    onApply({ ...draft, city: draft.city.trim(), destination: draft.destination.trim() })
    setOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={openChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-input px-4 text-sm font-semibold text-muted-foreground transition hover:bg-accent hover:text-accent-foreground active:scale-95 aria-expanded:bg-accent motion-reduce:transition-none"
        >
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          More filters
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-viewport-lg max-w-2xl gap-5 overflow-y-auto p-6 duration-300 ease-out motion-reduce:animate-none">
        <div>
          <DialogTitle className="text-h3">More filters</DialogTitle>
          <DialogDescription className="mt-1 text-muted-foreground">
            Narrow the list by place and dates.
          </DialogDescription>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor={cityId}>Customer&apos;s city</Label>
            <Input
              id={cityId}
              value={draft.city}
              maxLength={100}
              placeholder="For example Lahore"
              onChange={(event) => set({ city: event.target.value })}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={destinationId}>Destination</Label>
            <Input
              id={destinationId}
              value={draft.destination}
              maxLength={100}
              placeholder="For example Hunza"
              onChange={(event) => set({ destination: event.target.value })}
            />
          </div>
          {DATES.map(({ key, label }) => (
            <DateField key={key} label={label} value={draft[key]} onChange={(day) => set({ [key]: day })} />
          ))}
        </div>
        <DialogFooter className="flex-row justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => setDraft(NONE)}>
            Clear these
          </Button>
          <Button type="button" onClick={apply}>
            Show leads
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default MoreFiltersDialog
