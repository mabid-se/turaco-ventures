'use client'

import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { useArchiveTripCost } from '@/hooks/use-trip-costs'
import { vendorFailureOf } from '@/hooks/use-vendors'
import type { TripCost } from '@/lib/trip-costs'

type ArchiveVersionDialogProps = { version: TripCost; onClose: () => void }

/** "Archive this version?" (spec M9-01 AC-6); the API's message shows on failure. */
const ArchiveVersionDialog = ({ version, onClose }: ArchiveVersionDialogProps) => {
  const archive = useArchiveTripCost(version.tripId)
  const confirm = () =>
    archive.mutate(version.id, {
      onSuccess: () => {
        toast.success('Version archived', { description: version.name })
        onClose()
      },
    })

  return (
    <ConfirmDialog
      open
      onOpenChange={onClose}
      title="Archive this version?"
      description={`"${version.name}" leaves this page and cannot be brought back here. The trip price and the other versions stay as they are.`}
      cancelLabel="Keep it"
      confirmLabel="Archive"
      pendingLabel="Archiving"
      destructive
      isPending={archive.isPending}
      error={vendorFailureOf(archive.error) ?? undefined}
      onConfirm={confirm}
    />
  )
}

export default ArchiveVersionDialog
