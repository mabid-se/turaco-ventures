'use client'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import VendorFields from '@/app/admin/vendors/_components/VendorFields'
import { useEditVendorForm } from '@/hooks/use-vendor-form'
import type { VendorDetail } from '@/lib/vendors'
import { toast } from 'sonner'

type DetailsDialogProps = { vendor: VendorDetail; open: boolean; onOpenChange: (open: boolean) => void }

/** The footer's line for each state (mockup `m3-02` "Edit details"). */
const STATUS_LINE = { unchanged: 'No changes yet', changed: 'You have unsaved changes', saving: 'Saving' } as const

/**
 * "Edit details" (spec M3-02 AC-10; M3-08 Q10 B): the Details fields in a dialog with their own Save, one request with
 * only the changed fields. A failure keeps the dialog open with the changes.
 */
const DetailsDialog = ({ vendor, open, onOpenChange }: DetailsDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-2xl">
      {open && <DetailsForm vendor={vendor} onOpenChange={onOpenChange} />}
    </DialogContent>
  </Dialog>
)

const DetailsForm = ({ vendor, onOpenChange }: Omit<DetailsDialogProps, 'open'>) => {
  const edit = useEditVendorForm(vendor, () => {
    toast.success('Details saved')
    onOpenChange(false)
  })
  const status = (edit.isPending && 'saving') || (edit.hasChanges && 'changed') || 'unchanged'

  return (
    <form noValidate onSubmit={edit.submit} className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">Edit details</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
          How we reach this vendor. Only the team sees them.
        </DialogDescription>
      </div>
      <VendorFields form={edit.form} />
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
