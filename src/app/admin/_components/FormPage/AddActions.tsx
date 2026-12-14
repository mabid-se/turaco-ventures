'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import type { NewPhotos, SavedImage } from '@/hooks/use-photo-editor'

type AddActionsProps = {
  /** The Details form the Add button sends. */
  formId: string
  /** "Add hotel". */
  label: string
  /** Where Cancel goes: the list. */
  listLink: string
  failure: string | null
  isPending: boolean
  photos: NewPhotos
}

type ButtonState = 'waiting' | 'adding' | 'ready'

/** The Add page's last row (spec M7-14): the form's error, Cancel (asks first when photos were added, AC-8) and Add. */
const AddActions = ({ formId, label, listLink, failure, isPending, photos }: AddActionsProps) => {
  const router = useRouter()
  const [isAsking, setAsking] = useState(false)
  let state: ButtonState = 'ready'
  if (isPending || photos.isSaving) state = 'adding'
  if (photos.isWaiting) state = 'waiting'
  const text: Record<ButtonState, string> = { waiting: 'Uploading photos', adding: 'Adding', ready: label }

  return (
    <div className="grid gap-4">
      {failure && <FormAlert>{failure}</FormAlert>}
      <div className="flex justify-end gap-2">
        <Button asChild variant="ghost">
          <Link
            href={listLink}
            onClick={(event) => {
              if (!photos.hasChanges) return
              event.preventDefault()
              setAsking(true)
            }}
          >
            Cancel
          </Link>
        </Button>
        <Button type="submit" form={formId} disabled={state !== 'ready'} aria-busy={state !== 'ready' || undefined}>
          {text[state]}
        </Button>
      </div>
      <ConfirmDialog
        open={isAsking}
        onOpenChange={setAsking}
        title="Discard your changes?"
        description="The photos you added and the details you typed will be lost."
        cancelLabel="Keep editing"
        confirmLabel="Discard"
        destructive
        onConfirm={() => router.push(listLink)}
      />
    </div>
  )
}

type AddedTexts = {
  /** "Hotel added". */
  title: string
  /** The new item's name, for the failure line. */
  name: string
  /** The line when no photos were added (each Add page's text from M3). */
  next: string
  /** The line when photos were saved: "2 photos saved. Add a room type with a rate, then publish it." */
  withPhotos: (photos: string) => string
}

/** The toast after Add (spec M7-14 AC-4, AC-5, AC-7); `saved` is null when the photo save failed. */
export function toastAdded(saved: SavedImage[] | null, texts: AddedTexts) {
  if (saved === null) {
    toast.error('Photos not saved', {
      description: `${texts.name} is saved, but its photos are not. Add them again from its page.`,
    })
    return
  }
  if (saved.length === 0) return void toast.success(texts.title, { description: texts.next })
  const count = saved.length === 1 ? '1 photo' : `${saved.length} photos`
  toast.success(texts.title, { description: texts.withPhotos(count) })
}

export default AddActions
