'use client'

import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import TripRunFields from '@/app/admin/trip-runs/_components/TripRunFields'
import { useEditTripRunForm } from '@/hooks/use-trip-run-form'
import type { TripRun } from '@/lib/trip-runs'

type EditTripRunDialogProps = { run: TripRun; open: boolean; onClose: () => void }

/** "Edit trip run" (spec M6-01 AC-8, mockup `m6-02`): the details only; the source and trip never change. */
const EditTripRunDialog = ({ run, open, onClose }: EditTripRunDialogProps) => (
  <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
    <DialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-2xl lg:max-h-viewport-xl">
      {open && <EditForm run={run} onClose={onClose} />}
    </DialogContent>
  </Dialog>
)

const EditForm = ({ run, onClose }: { run: TripRun; onClose: () => void }) => {
  const edit = useEditTripRunForm(run, (saved) => {
    if (saved !== run) toast.success('Trip run updated', { description: saved.title })
    onClose()
  })

  return (
    <form noValidate onSubmit={edit.submit} className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">Edit trip run</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">{run.title}</DialogDescription>
      </div>
      <TripRunFields form={edit.form} />
      <p className="text-sm text-muted-foreground">
        The quotation, departure and trip cannot change after the run starts.
      </p>
      {edit.failure && <FormAlert>{edit.failure}</FormAlert>}
      <div className="flex justify-end gap-2 border-t pt-4">
        <Button type="button" variant="ghost" disabled={edit.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={edit.isPending} aria-busy={edit.isPending || undefined}>
          {edit.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  )
}

export default EditTripRunDialog
