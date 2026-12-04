'use client'

import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { useArchiveDestination } from '@/hooks/use-destinations'
import { vendorFailureOf } from '@/hooks/use-vendors'

type ArchiveDestinationDialogProps = {
  destination: { id: string; name: string }
  open: boolean
  onOpenChange: (open: boolean) => void
  /** After the archive, for example to leave the destination's page. */
  onArchived?: () => void
}

/** "Archive Naran & Kaghan?" with the mockup's words (spec M3-03 AC-12); the API's message shows on failure. */
const ArchiveDestinationDialog = ({ destination, open, onOpenChange, onArchived }: ArchiveDestinationDialogProps) => {
  const archive = useArchiveDestination(destination.id)
  const failure = vendorFailureOf(archive.error) ?? undefined

  const confirm = () =>
    archive.mutate(undefined, {
      onSuccess: () => {
        toast.success('Destination archived', { description: `${destination.name} is in the Archived tab.` })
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
      title={`Archive ${destination.name}?`}
      description="It leaves the website and the list."
      cancelLabel="Keep destination"
      confirmLabel="Archive"
      pendingLabel="Archiving"
      destructive
      isPending={archive.isPending}
      error={failure}
      onConfirm={confirm}
    >
      {destination.name} leaves the website at once. Its hotels, trips and leads keep the link, and its web address
      stays reserved. Archived destinations cannot be restored yet.
    </ConfirmDialog>
  )
}

export default ArchiveDestinationDialog
