'use client'

import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { useArchiveTrip } from '@/hooks/use-admin-trips'
import { vendorFailureOf } from '@/hooks/use-vendors'

type ArchiveTripDialogProps = {
  trip: { id: string; title: string }
  open: boolean
  onOpenChange: (open: boolean) => void
  /** After the archive, for example to leave the trip's page. */
  onArchived?: () => void
}

/** "Archive Naran, Kaghan & Babusar Top?" (spec M3-06 AC-9); the API's message shows on failure. */
const ArchiveTripDialog = ({ trip, open, onOpenChange, onArchived }: ArchiveTripDialogProps) => {
  const archive = useArchiveTrip(trip.id)
  const failure = vendorFailureOf(archive.error) ?? undefined

  const confirm = () =>
    archive.mutate(undefined, {
      onSuccess: () => {
        toast.success('Trip archived', { description: `${trip.title} is in the Archived tab.` })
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
      title={`Archive ${trip.title}?`}
      description="It leaves the website and the list."
      cancelLabel="Keep trip"
      confirmLabel="Archive"
      pendingLabel="Archiving"
      destructive
      isPending={archive.isPending}
      error={failure}
      onConfirm={confirm}
    >
      {trip.title} leaves the trips page at once, with its departures. Leads and bookings that name it keep the link.
      Archived trips cannot be restored yet.
    </ConfirmDialog>
  )
}

export default ArchiveTripDialog
