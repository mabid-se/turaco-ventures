'use client'

import { ArrowDown, ArrowUp, Pencil, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { useSaveAttractions } from '@/hooks/use-destinations'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { type AttractionDraft, attractionsBody } from '@/lib/destination-form'
import type { DestinationDetail } from '@/lib/destinations'

import AttractionDialog from './AttractionDialog'

type AttractionsDialogProps = { destination: DestinationDetail; open: boolean; onOpenChange: (open: boolean) => void }

const MAX_ATTRACTIONS = 30
const EMPTY: AttractionDraft = { name: '', description: '', imageUrl: '' }

const draftsOf = ({ attractions }: DestinationDetail): AttractionDraft[] =>
  attractions.map(({ id, name, description, imageUrl }) => ({ id, name, description, imageUrl: imageUrl ?? '' }))

const moved = (rows: AttractionDraft[], from: number, to: number) => {
  const next = [...rows]
  const [row] = next.splice(from, 1)
  next.splice(to, 0, row!)
  return next
}

/**
 * "Edit attractions" (spec M3-03 AC-10, mockup `m3-03`): up to 30 rows, each edited in its own dialog, moved or
 * removed here; "Save attractions" sends the whole list once.
 */
const AttractionsDialog = ({ destination, open, onOpenChange }: AttractionsDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-2xl">
      {open && <AttractionsEditor destination={destination} onOpenChange={onOpenChange} />}
    </DialogContent>
  </Dialog>
)

type Editing = { index: number | null; draft: AttractionDraft }

const AttractionsEditor = ({ destination, onOpenChange }: Omit<AttractionsDialogProps, 'open'>) => {
  const [initial] = useState(() => draftsOf(destination))
  const [rows, setRows] = useState(initial)
  const [editing, setEditing] = useState<Editing | null>(null)
  const save = useSaveAttractions(destination.id)
  const changed = JSON.stringify(rows) !== JSON.stringify(initial)
  const failure = vendorFailureOf(save.error)

  const done = (row: AttractionDraft) => {
    const index = editing?.index ?? null
    setRows((current) => (index === null ? [...current, row] : current.map((old, at) => (at === index ? row : old))))
    setEditing(null)
  }
  const submit = () =>
    save.mutate(attractionsBody(rows), {
      onSuccess: () => {
        toast.success('Attractions saved')
        onOpenChange(false)
      },
    })

  return (
    <div className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">Edit attractions</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
          Places to see, in the order shown on the page.
        </DialogDescription>
      </div>
      {rows.length === 0 && (
        <p className="text-sm text-muted-foreground">No attractions yet. Add the places people go to see here.</p>
      )}
      <ol aria-label="Attractions" className="grid divide-y rounded-xl border empty:hidden">
        {rows.map((row, index) => (
          <li key={row.id ?? `new-${index}`} className="flex items-start gap-2 px-4 py-3">
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{row.name}</span>
              <span className="line-clamp-2 text-sm text-muted-foreground">{row.description}</span>
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Edit ${row.name}`}
              onClick={() => setEditing({ index, draft: row })}
            >
              <Pencil aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Move ${row.name} up`}
              disabled={index === 0}
              onClick={() => setRows(moved(rows, index, index - 1))}
            >
              <ArrowUp aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Move ${row.name} down`}
              disabled={index === rows.length - 1}
              onClick={() => setRows(moved(rows, index, index + 1))}
            >
              <ArrowDown aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove ${row.name}`}
              className="text-destructive"
              onClick={() => setRows(rows.filter((_, at) => at !== index))}
            >
              <X aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={rows.length >= MAX_ATTRACTIONS}
          onClick={() => setEditing({ index: null, draft: EMPTY })}
        >
          <Plus aria-hidden="true" />
          Add attraction
        </Button>
        <p className="text-sm text-muted-foreground">
          {rows.length} of {MAX_ATTRACTIONS}
        </p>
      </div>
      {failure && <FormAlert>{failure}</FormAlert>}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <Button type="button" variant="ghost" disabled={save.isPending} onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button
          type="button"
          disabled={!changed || save.isPending}
          aria-busy={save.isPending || undefined}
          onClick={submit}
        >
          {save.isPending ? 'Saving' : 'Save attractions'}
        </Button>
      </div>
      <AttractionDialog
        draft={editing?.draft}
        destinationName={destination.name}
        onDone={done}
        onClose={() => setEditing(null)}
      />
    </div>
  )
}

export default AttractionsDialog
