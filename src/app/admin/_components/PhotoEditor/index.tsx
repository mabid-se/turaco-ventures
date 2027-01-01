'use client'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import FormAlert from '@/app/_components/shared/FormAlert'
import PhotoList, { type PhotoListActions } from '@/app/_components/shared/PhotoList'
import { Dialog, DialogTitle } from '@/app/_components/ui/dialog'
import GalleryButton from '@/app/admin/_components/GalleryPicker/GalleryButton'
import { PickerDialogContent } from '@/app/admin/_components/GalleryPicker/PickerHost'
import { type SavedImage, usePhotoEditor } from '@/hooks/use-photo-editor'
import { type PhotoKind, usePhotoUploads } from '@/hooks/use-photo-uploads'
import { ApiError } from '@/lib/api'
import { PHOTO_LIMIT } from '@/lib/photos'
import { useState } from 'react'
import { toast } from 'sonner'

import EditorFooter, { footerState } from './EditorFooter'

export type { PhotoKind }

type PhotoEditorProps = {
  open: boolean
  kind: PhotoKind
  itemId: string
  /** The item's name, for the photo viewer: "Naran". */
  itemName: string
  /** The saved photos from the panel's detail query, in order. */
  images: SavedImage[]
  onOpenChange: (open: boolean) => void
  /** The saved list as the API answered it; the panel puts it in its detail query. */
  onSaved: (images: SavedImage[]) => void
}

/** Why the save failed: the API's message, or the mockup's network line (spec M3-01 AC-9). */
const saveFailure = (error: unknown) => {
  if (!(error instanceof ApiError)) return null
  if (error.kind === 'network') return 'We could not reach the server. Please try again in a minute.'
  return error.message
}

type EditorBodyProps = Omit<PhotoEditorProps, 'open'>

const EditorBody = ({ kind, itemId, itemName, images, onOpenChange, onSaved }: EditorBodyProps) => {
  const editor = usePhotoEditor(kind, itemId, images)
  const uploads = usePhotoUploads(kind, editor.append)
  const [isAsking, setAsking] = useState(false)
  const { save } = editor
  const failure = saveFailure(save.error) ?? uploads.problem
  const state = footerState({ isSaving: save.isPending, isUploading: uploads.isUploading, isChanged: editor.isChanged })

  const close = () => onOpenChange(false)
  const requestClose = () => {
    if (save.isPending) return
    if (editor.isChanged || uploads.isUploading) setAsking(true)
    else close()
  }
  const submit = () => {
    if (state !== 'changed') return
    save.mutate(undefined, {
      onSuccess: ({ data }) => {
        toast.success('Photos saved', { description: 'The first photo is the cover.' })
        onSaved(data)
        close()
      },
    })
  }
  const room = PHOTO_LIMIT - editor.photos.length - uploads.uploads.length
  const actions: PhotoListActions = {
    pick: (files) => uploads.add(files, room),
    caption: editor.caption,
    cover: editor.cover,
    move: editor.move,
    remove: editor.remove,
    cancelUpload: uploads.cancel,
    retryUpload: uploads.retry,
    removeUpload: uploads.remove,
  }

  return (
    <Dialog open onOpenChange={(next) => !next && requestClose()}>
      <PickerDialogContent
        aria-describedby={undefined}
        className="top-4 bottom-4 max-w-3xl translate-y-0 content-start gap-5 overflow-y-auto rounded-2xl border bg-card p-5 text-base text-card-foreground shadow-lg ring-0 duration-300 ease-out motion-reduce:animate-none sm:top-8 sm:bottom-8 sm:p-6"
      >
        <DialogTitle className="border-b pb-3 text-lg font-semibold">Edit photos</DialogTitle>
        <PhotoList
          itemName={itemName}
          itemNoun={kind}
          photos={editor.photos}
          uploads={uploads.uploads}
          rejected={uploads.rejected}
          notSetUp={uploads.notSetUp}
          actions={actions}
          galleryButton={
            <GalleryButton
              place={itemName}
              backLabel="Back to Edit photos"
              added={editor.photos.map((photo) => photo.url)}
              room={room}
              limit={PHOTO_LIMIT}
              onPick={(files) => files.forEach((file) => editor.append(file.url, file.caption ?? ''))}
            />
          }
        />
        {failure && <FormAlert>{failure}</FormAlert>}
        <EditorFooter state={state} onSave={submit} />
        <ConfirmDialog
          open={isAsking}
          onOpenChange={setAsking}
          title="Discard your changes?"
          description="The photos you added and your other changes will be lost."
          cancelLabel="Keep editing"
          confirmLabel="Discard"
          destructive
          onConfirm={close}
        />
      </PickerDialogContent>
    </Dialog>
  )
}

/**
 * "Edit photos" for a destination, hotel, vehicle or trip (spec M3-01, mockup m3-03 layout B): the photo list, uploads
 * and one "Save photos". Closing with changes or running uploads asks first (AC-12, Q4). The editor's state lives only
 * while it is open: closing drops unsaved changes and stops running uploads.
 */
const PhotoEditor = ({ open, ...props }: PhotoEditorProps) => {
  if (!open) return null
  return <EditorBody {...props} />
}

export default PhotoEditor
