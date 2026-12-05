'use client'

import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { useArchiveHotel } from '@/hooks/use-hotels'
import { vendorFailureOf } from '@/hooks/use-vendors'

type ArchiveHotelDialogProps = {
  hotel: { id: string; name: string }
  open: boolean
  onOpenChange: (open: boolean) => void
  /** After the archive, for example to leave the hotel's page. */
  onArchived?: () => void
}

/** "Archive Karim Hotel Skardu?" with the mockup's words (spec M3-04 AC-11); the API's message shows on failure. */
const ArchiveHotelDialog = ({ hotel, open, onOpenChange, onArchived }: ArchiveHotelDialogProps) => {
  const archive = useArchiveHotel(hotel.id)
  const failure = vendorFailureOf(archive.error) ?? undefined

  const confirm = () =>
    archive.mutate(undefined, {
      onSuccess: () => {
        toast.success('Hotel archived', { description: `${hotel.name} is in the Archived tab.` })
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
      title={`Archive ${hotel.name}?`}
      description="It leaves the website and the list."
      cancelLabel="Keep hotel"
      confirmLabel="Archive"
      pendingLabel="Archiving"
      destructive
      isPending={archive.isPending}
      error={failure}
      onConfirm={confirm}
    >
      {hotel.name} leaves the hotels page at once, with its room types and rates. Leads that asked for it keep the link.
      Archived hotels cannot be restored yet.
    </ConfirmDialog>
  )
}

export default ArchiveHotelDialog
