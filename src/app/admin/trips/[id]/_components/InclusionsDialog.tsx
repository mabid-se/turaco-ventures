'use client'

import { useState } from 'react'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import LinesField from '@/app/_components/shared/form/LinesField'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { useSaveInclusions } from '@/hooks/use-trip-content'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { type InclusionLists, inclusionListsOf, inclusionsBody, MAX_INCLUSIONS, repeatedLine } from '@/lib/trip-content'
import type { TripDetail } from '@/lib/trips-admin'

type InclusionsDialogProps = { trip: TripDetail; open: boolean; onOpenChange: (open: boolean) => void }

const STATUS_LINE = { unchanged: 'No changes yet', changed: 'You have unsaved changes', saving: 'Saving' } as const
const tooLong = (lines: readonly string[]) =>
  lines.map((line) => (line.trim().length > 200 ? 'Use 200 characters or fewer' : undefined))

/**
 * "Edit included and not included" (spec M3-07 AC-6, mockup `m3-06`): two line lists that share 40 lines, each line up
 * to 200 characters; "Save inclusions" sends both once.
 */
const InclusionsDialog = ({ trip, open, onOpenChange }: InclusionsDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-3xl">
      {open && <InclusionsEditor trip={trip} onOpenChange={onOpenChange} />}
    </DialogContent>
  </Dialog>
)

const InclusionsEditor = ({ trip, onOpenChange }: Omit<InclusionsDialogProps, 'open'>) => {
  const [initial] = useState(() => inclusionListsOf(trip))
  const [lists, setLists] = useState<InclusionLists>(initial)
  const save = useSaveInclusions(trip.id)
  const total = lists.included.length + lists.excluded.length
  const count = `${total} of ${MAX_INCLUSIONS}`
  const repeated = repeatedLine(lists)
  const errors = { included: tooLong(lists.included), excluded: tooLong(lists.excluded) }
  const hasErrors = Boolean(repeated) || [...errors.included, ...errors.excluded].some(Boolean)
  const changed = JSON.stringify(lists) !== JSON.stringify(initial)
  const status = (save.isPending && 'saving') || (changed && 'changed') || 'unchanged'
  const failure = vendorFailureOf(save.error)
  const change = (kind: keyof InclusionLists) => (lines: string[]) => setLists((old) => ({ ...old, [kind]: lines }))

  const submit = () =>
    save.mutate(inclusionsBody(lists), {
      onSuccess: () => {
        toast.success('Inclusions saved')
        onOpenChange(false)
      },
    })

  return (
    <div className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">Edit included and not included</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
          What the price covers, and what it does not.
        </DialogDescription>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <LinesField
          legend="Included"
          hint="Up to 40 lines in all, each in the order shown on the trip page."
          addLabel="Add a line"
          placeholder="For example Breakfast and dinner"
          max={MAX_INCLUSIONS - lists.excluded.length}
          count={count}
          value={lists.included}
          onChange={change('included')}
          errors={errors.included}
        />
        <LinesField
          legend="Not included"
          hint="Up to 40 lines in all, each in the order shown on the trip page."
          addLabel="Add a line"
          placeholder="For example Horse and boat rides"
          max={MAX_INCLUSIONS - lists.included.length}
          count={count}
          value={lists.excluded}
          onChange={change('excluded')}
          errors={errors.excluded}
        />
      </div>
      {repeated && (
        <FormAlert className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
          {repeated}
        </FormAlert>
      )}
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
          disabled={!changed || hasErrors || save.isPending}
          aria-busy={save.isPending || undefined}
          onClick={submit}
        >
          {save.isPending ? 'Saving' : 'Save inclusions'}
        </Button>
      </div>
    </div>
  )
}

export default InclusionsDialog
