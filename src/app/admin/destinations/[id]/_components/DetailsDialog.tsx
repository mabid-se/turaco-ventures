'use client'

import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { PickerDialogContent } from '@/app/admin/_components/GalleryPicker/PickerHost'
import DestinationFields from '@/app/admin/destinations/_components/DestinationFields'
import { useEditDestinationForm } from '@/hooks/use-destination-form'
import type { DestinationDetail } from '@/lib/destinations'

type DetailsDialogProps = { destination: DestinationDetail; open: boolean; onOpenChange: (open: boolean) => void }

/** The footer's line for each state (mockup `m3-03` "Edit details"). */
const STATUS_LINE = { unchanged: 'No changes yet', changed: 'You have unsaved changes', saving: 'Saving' } as const

/**
 * "Edit details" (spec M3-03 AC-5 to AC-8): the Details fields in a dialog with one Save, sending only the changed
 * fields. A failure keeps the dialog open with the changes.
 */
const DetailsDialog = ({ destination, open, onOpenChange }: DetailsDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <PickerDialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-3xl">
      {open && <DetailsForm destination={destination} onOpenChange={onOpenChange} />}
    </PickerDialogContent>
  </Dialog>
)

const DetailsForm = ({ destination, onOpenChange }: Omit<DetailsDialogProps, 'open'>) => {
  const edit = useEditDestinationForm(destination, () => {
    toast.success('Details saved', { description: 'The website shows the change within a minute.' })
    onOpenChange(false)
  })
  const status = (edit.isPending && 'saving') || (edit.hasChanges && 'changed') || 'unchanged'

  return (
    <form noValidate onSubmit={edit.submit} className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">Edit details</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
          What the destination page shows. Saved together with one Save.
        </DialogDescription>
      </div>
      <DestinationFields form={edit.form} />
      {edit.failure && <FormAlert>{edit.failure}</FormAlert>}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <p aria-live="polite" className="mr-auto text-sm text-muted-foreground">
          {STATUS_LINE[status]}
        </p>
        <Button type="button" variant="ghost" disabled={edit.isPending} onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="submit" disabled={!edit.hasChanges || edit.isPending} aria-busy={edit.isPending || undefined}>
          {edit.isPending ? 'Saving' : 'Save'}
        </Button>
      </div>
    </form>
  )
}

export default DetailsDialog
