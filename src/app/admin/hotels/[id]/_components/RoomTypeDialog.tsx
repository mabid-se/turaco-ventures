'use client'

import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import TextField from '@/app/_components/shared/form/TextField'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { useRoomTypeForm } from '@/hooks/use-hotel-form'
import type { HotelDetail, RoomType } from '@/lib/hotels'

type RoomTypeDialogProps = {
  hotel: HotelDetail
  open: boolean
  /** The room type to rename, or nothing for "Add room type". */
  roomType: RoomType | undefined
  onClose: () => void
}

/** The words of each mode (mockup `m3-04` "Add room type"). */
const TEXTS = {
  add: { title: 'Add room type', submit: 'Add room type', pending: 'Adding', toast: 'Room type added' },
  edit: { title: 'Rename or change guests', submit: 'Save', pending: 'Saving', toast: 'Room type saved' },
} as const

/** "Add room type" or "Rename or change guests" (spec M3-04 AC-7): a name and the guests per room. */
const RoomTypeDialog = ({ hotel, open, roomType, onClose }: RoomTypeDialogProps) => (
  <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
    <DialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-md">
      {open && <RoomTypeForm hotel={hotel} roomType={roomType} onClose={onClose} />}
    </DialogContent>
  </Dialog>
)

const RoomTypeForm = ({ hotel, roomType, onClose }: Omit<RoomTypeDialogProps, 'open'>) => {
  const texts = TEXTS[roomType ? 'edit' : 'add']
  const save = useRoomTypeForm(hotel.id, roomType, () => {
    if (roomType) toast.success(texts.toast)
    else toast.success(texts.toast, { description: 'Add a nightly rate for it.' })
    onClose()
  })
  const { errors } = save.form.formState

  return (
    <form noValidate onSubmit={save.submit} className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">{texts.title}</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">{hotel.name}</DialogDescription>
      </div>
      <TextField
        label="Name"
        required
        autoComplete="off"
        placeholder="For example Deluxe double"
        error={errors.name?.message}
        {...save.form.register('name')}
      />
      <TextField
        label="Guests per room"
        required
        type="number"
        inputMode="numeric"
        min={1}
        max={20}
        description="Shown on the hotel card, such as “Up to 2 guests”."
        error={errors.capacity?.message}
        {...save.form.register('capacity')}
      />
      {save.failure && <FormAlert>{save.failure}</FormAlert>}
      <div className="flex justify-end gap-2 border-t pt-4">
        <Button type="button" variant="ghost" disabled={save.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending} aria-busy={save.isPending || undefined}>
          {save.isPending ? texts.pending : texts.submit}
        </Button>
      </div>
    </form>
  )
}

export default RoomTypeDialog
