'use client'

import { Plus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/app/_components/ui/button'
import RateDialog from '@/app/admin/_components/RateDialog'
import { useSaveRate } from '@/hooks/use-hotels'
import type { RateSave } from '@/hooks/use-rate-form'
import { type HotelDetail, type HotelRate, rateSavedLine, type RoomType } from '@/lib/hotels'
import { pricedAs } from '@/lib/rates'

import ArchiveRoomItemDialog from './ArchiveRoomItemDialog'
import RoomTypeDialog from './RoomTypeDialog'
import RoomTypeItem from './RoomTypeItem'

type RoomTypesProps = {
  hotel: HotelDetail
  /** The super admin and operations add, change and archive; every other staff role only reads (spec M3-04 AC-11). */
  canEdit: boolean
  /** Only the super admin sees and sets cost prices (decision 30). */
  showCost: boolean
}

const guestsLine = (capacity: number) => `up to ${capacity} ${capacity === 1 ? 'guest' : 'guests'}`

/** Which dialog is open: a room type (none for "Add room type"), a rate (none for "Add rate"), or an archive. */
type Editing =
  | { kind: 'room-type'; roomType?: RoomType }
  | { kind: 'rate'; roomType: RoomType; rate?: HotelRate }
  | { kind: 'archive'; roomType: RoomType; rate?: HotelRate }

/**
 * The Room types and rates card (spec M3-04 AC-6 to AC-9, mockup `m3-04` design C): each room type is a row that
 * opens to its rates. Each room type and each rate saves on its own through a dialog.
 */
const RoomTypes = ({ hotel, canEdit, showCost }: RoomTypesProps) => {
  const [editing, setEditing] = useState<Editing | null>(null)
  const close = () => setEditing(null)
  const rating = editing?.kind === 'rate' ? editing : null
  const rateSave = useHotelRateSave(hotel.id, rating)
  const archiving = editing?.kind === 'archive' ? editing : null

  return (
    <div className="grid gap-4">
      <p className="text-sm text-muted-foreground">
        Each room type and each rate saves on its own. A rate without dates is always valid; a dated rate wins on its
        days.
      </p>
      {hotel.roomTypes.length === 0 && (
        <p className="rounded-md border border-dashed px-3.5 py-3 text-sm text-muted-foreground">
          No room types yet. Add the rooms this hotel offers, then a nightly rate for each.
        </p>
      )}
      <ul aria-label="Room types" className="grid gap-3 empty:hidden">
        {hotel.roomTypes.map((roomType) => (
          <RoomTypeItem
            key={roomType.id}
            roomType={roomType}
            canEdit={canEdit}
            showCost={showCost}
            onRename={() => setEditing({ kind: 'room-type', roomType })}
            onArchive={(rate) => setEditing({ kind: 'archive', roomType, rate })}
            onRate={(rate) => setEditing({ kind: 'rate', roomType, rate })}
          />
        ))}
      </ul>
      {canEdit && (
        <div>
          <Button
            type="button"
            variant="outline"
            aria-haspopup="dialog"
            onClick={() => setEditing({ kind: 'room-type' })}
          >
            <Plus aria-hidden="true" />
            Add room type
          </Button>
        </div>
      )}
      {canEdit && (
        <>
          <RoomTypeDialog
            hotel={hotel}
            open={editing?.kind === 'room-type'}
            roomType={editing?.roomType}
            onClose={close}
          />
          <RateDialog
            open={rating !== null}
            title={`Rate for ${rating?.roomType.name}`}
            line={`${hotel.name} · ${guestsLine(rating?.roomType.capacity ?? 0)}`}
            unit="night"
            priceHint="In PKR. What the customer pays for one room for one night."
            showCost={showCost}
            rate={rating?.rate && { ...rating.rate, price: rating.rate.pricePerNight }}
            save={rateSave}
            onClose={close}
          />
          <ArchiveRoomItemDialog hotelId={hotel.id} editing={archiving} onClose={close} />
        </>
      )}
    </div>
  )
}

/** Saves a room type's rate with the API's `pricePerNight`, and toasts "Rate saved" (spec M3-04 AC-8). */
function useHotelRateSave(hotelId: string, rating: { roomType: RoomType; rate?: HotelRate } | null): RateSave {
  const save = useSaveRate(hotelId)
  return {
    isPending: save.isPending,
    error: save.error,
    reset: save.reset,
    send: (body, onSaved) => {
      if (!rating) return
      const { roomType, rate } = rating
      const input = { roomTypeId: roomType.id, rateId: rate?.id, body: pricedAs('pricePerNight', body) }
      save.mutate(input, {
        onSuccess: (saved) => {
          toast.success('Rate saved', { description: rateSavedLine(roomType.name, saved as HotelRate) })
          onSaved()
        },
      })
    },
  }
}

export default RoomTypes
