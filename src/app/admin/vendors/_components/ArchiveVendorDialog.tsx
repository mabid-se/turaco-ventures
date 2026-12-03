'use client'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { useArchiveVendor, vendorFailureOf } from '@/hooks/use-vendors'
import { toast } from 'sonner'

type ArchiveVendorDialogProps = {
  vendor: { id: string; name: string; code: string }
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The vendor page goes back to the list; the list only closes the dialog. */
  onArchived?: () => void
}

/**
 * "Archive Karim Prado Skardu?" (spec M3-02 AC-7, mockups `m3-01` and `m3-02`): one request, then the toast and the
 * dialog closes. A failure keeps the dialog open with the API's message or the network line.
 */
const ArchiveVendorDialog = ({ vendor, open, onOpenChange, onArchived }: ArchiveVendorDialogProps) => {
  const archive = useArchiveVendor(vendor.id)
  const failure = vendorFailureOf(archive.error) ?? undefined

  const confirm = () =>
    archive.mutate(undefined, {
      onSuccess: () => {
        toast.success('Vendor archived', { description: `${vendor.name} is in the Archived tab.` })
        onOpenChange(false)
        onArchived?.()
      },
    })
  const openChange = (next: boolean) => {
    if (!next) archive.reset()
    onOpenChange(next)
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={openChange}
      title={`Archive ${vendor.name}?`}
      description="It leaves the vendor list."
      cancelLabel="Keep vendor"
      confirmLabel="Archive"
      pendingLabel="Archiving"
      destructive
      isPending={archive.isPending}
      error={failure}
      onConfirm={confirm}
    >
      {vendor.name} ({vendor.code}) can no longer be picked for a hotel or vehicle. Its linked hotels and vehicles keep
      the link, and its bank accounts are kept. Archived vendors cannot be restored yet.
    </ConfirmDialog>
  )
}

export default ArchiveVendorDialog
