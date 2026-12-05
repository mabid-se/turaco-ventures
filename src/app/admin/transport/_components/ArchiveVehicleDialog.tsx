'use client'

import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { useArchiveVehicle } from '@/hooks/use-vehicles'
import { vendorFailureOf } from '@/hooks/use-vendors'

type ArchiveVehicleDialogProps = {
  vehicle: { id: string; name: string }
  open: boolean
  onOpenChange: (open: boolean) => void
  /** After the archive, for example to leave the vehicle's page. */
  onArchived?: () => void
}

/** "Archive Toyota Prado?" with the mockup's words (spec M3-05 AC-9); the API's message shows on failure. */
const ArchiveVehicleDialog = ({ vehicle, open, onOpenChange, onArchived }: ArchiveVehicleDialogProps) => {
  const archive = useArchiveVehicle(vehicle.id)
  const failure = vendorFailureOf(archive.error) ?? undefined

  const confirm = () =>
    archive.mutate(undefined, {
      onSuccess: () => {
        toast.success('Vehicle archived', { description: `${vehicle.name} is in the Archived tab.` })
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
      title={`Archive ${vehicle.name}?`}
      description="It leaves the website and the list."
      cancelLabel="Keep vehicle"
      confirmLabel="Archive"
      pendingLabel="Archiving"
      destructive
      isPending={archive.isPending}
      error={failure}
      onConfirm={confirm}
    >
      {vehicle.name} leaves the transport page at once, with its day rates. Leads that asked for it keep the link.
      Archived vehicles cannot be restored yet.
    </ConfirmDialog>
  )
}

export default ArchiveVehicleDialog
