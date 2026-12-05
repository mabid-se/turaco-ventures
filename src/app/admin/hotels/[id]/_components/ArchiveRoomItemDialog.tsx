'use client'

import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { useArchiveRoomItem } from '@/hooks/use-hotels'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { formatPKR } from '@/lib/format/formatPKR'
import type { HotelRate, RoomType } from '@/lib/hotels'
import { rateValidity } from '@/lib/rates'

type Archiving = { roomType: RoomType; rate?: HotelRate }

type ArchiveRoomItemDialogProps = {
  hotelId: string
  /** The room type to archive, or one of its rates; nothing when closed. */
  editing: Archiving | null
  onClose: () => void
}

const RESTORE = 'cannot be restored yet.'

/** The confirm's words for a room type or a rate (mockup `m3-04`). */
function textsOf({ roomType, rate }: Archiving) {
  if (!rate) {
    return {
      title: `Archive ${roomType.name}?`,
      description: 'Its rates are archived too.',
      body: `${roomType.name} leaves the hotel card on the website and can no longer be quoted. Archived room types ${RESTORE}`,
      cancel: 'Keep room type',
      toast: 'Room type archived',
    }
  }
  const validity = rateValidity(rate)
  const hasFallback = rate.validFrom !== null && roomType.rates.some((other) => other.validFrom === null)
  const fallback = hasFallback ? `${roomType.name} falls back to its always-valid rate on those days. ` : ''
  return {
    title: 'Archive this rate?',
    description: `${formatPKR(rate.pricePerNight)} a night, ${rate.validFrom ? validity : validity.toLowerCase()}.`,
    body: `${fallback}Archived rates ${RESTORE}`,
    cancel: 'Keep rate',
    toast: 'Rate archived',
  }
}

/** "Archive room type" or a rate's Archive (spec M3-04 AC-9): a confirm first; the row leaves the card. */
const ArchiveRoomItemDialog = ({ hotelId, editing, onClose }: ArchiveRoomItemDialogProps) => {
  const archive = useArchiveRoomItem(hotelId)
  if (!editing) return null
  const texts = textsOf(editing)
  const item = editing.rate
    ? { kind: 'rate' as const, id: editing.rate.id }
    : { kind: 'room-type' as const, id: editing.roomType.id }

  const confirm = () =>
    archive.mutate(item, {
      onSuccess: () => {
        toast.success(texts.toast)
        onClose()
      },
    })
  const openChange = (next: boolean) => {
    if (next) return
    archive.reset()
    onClose()
  }

  return (
    <ConfirmDialog
      open
      onOpenChange={openChange}
      title={texts.title}
      description={texts.description}
      cancelLabel={texts.cancel}
      confirmLabel="Archive"
      pendingLabel="Archiving"
      destructive
      isPending={archive.isPending}
      error={vendorFailureOf(archive.error) ?? undefined}
      onConfirm={confirm}
    >
      {texts.body}
    </ConfirmDialog>
  )
}

export default ArchiveRoomItemDialog
