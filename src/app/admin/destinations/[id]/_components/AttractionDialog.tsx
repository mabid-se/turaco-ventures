'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ImagePlus, Trash2 } from 'lucide-react'
import type { ChangeEvent, FormEvent } from 'react'
import { useForm, useWatch } from 'react-hook-form'

import FormAlert from '@/app/_components/shared/FormAlert'
import TextareaField from '@/app/_components/shared/form/TextareaField'
import TextField from '@/app/_components/shared/form/TextField'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import GalleryButton from '@/app/admin/_components/GalleryPicker/GalleryButton'
import { PickerDialogContent } from '@/app/admin/_components/GalleryPicker/PickerHost'
import { usePhotoUploads } from '@/hooks/use-photo-uploads'
import { type AttractionDraft, attractionSchema } from '@/lib/destination-form'
import { PHOTO_TYPES } from '@/lib/photos'
import LabelText from '@/app/_components/shared/form/LabelText'

type AttractionDialogProps = {
  /** The row being edited, an empty one for "Add attraction", or nothing when closed. */
  draft: AttractionDraft | undefined
  destinationName: string
  onDone: (row: AttractionDraft) => void
  onClose: () => void
}

/** One attraction's name, optional photo and description (spec M3-03 AC-10, mockup `m3-03` "Attraction"). */
const AttractionDialog = ({ draft, destinationName, onDone, onClose }: AttractionDialogProps) => (
  <Dialog open={draft !== undefined} onOpenChange={(open) => !open && onClose()}>
    <PickerDialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-lg">
      {draft && <AttractionForm draft={draft} destinationName={destinationName} onDone={onDone} onClose={onClose} />}
    </PickerDialogContent>
  </Dialog>
)

type AttractionFormProps = Omit<AttractionDialogProps, 'draft'> & { draft: AttractionDraft }

const AttractionForm = ({ draft, destinationName, onDone, onClose }: AttractionFormProps) => {
  const form = useForm<AttractionDraft>({ resolver: zodResolver(attractionSchema), defaultValues: draft })
  const { errors } = form.formState
  const photo = useWatch({ control: form.control, name: 'imageUrl' })
  const description = useWatch({ control: form.control, name: 'description' }) ?? ''
  const uploads = usePhotoUploads('destination', (url) => form.setValue('imageUrl', url, { shouldDirty: true }))
  const problem =
    uploads.rejected[0]?.reason ?? uploads.problem ?? (uploads.notSetUp ? 'Photo uploads are not set up yet.' : null)

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    uploads.add([...(event.target.files ?? [])].slice(0, 1), 1)
    event.target.value = ''
  }
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.stopPropagation()
    void form.handleSubmit((values) => onDone({ ...values, id: draft.id }))(event)
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-5 p-5 sm:p-6">
      <div className="border-b pb-3">
        <DialogTitle className="font-sans text-lg font-semibold">Attraction</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">{destinationName}</DialogDescription>
      </div>
      <TextField
        label="Name"
        required
        autoComplete="off"
        placeholder="For example Saif-ul-Malook Lake"
        error={errors.name?.message}
        {...form.register('name')}
      />
      <div className="grid gap-2">
        <p className="text-sm font-semibold">
          <LabelText text="Photo (optional)" />
        </p>
        {photo && (
          <div className="flex items-center gap-3">
            <span className="relative size-16 shrink-0 overflow-hidden rounded-lg">
              <RemotePhoto src={photo} alt="" sizes="4rem" className="object-cover" />
            </span>
            <Button
              type="button"
              variant="ghost"
              className="text-destructive"
              onClick={() => form.setValue('imageUrl', '')}
            >
              <Trash2 aria-hidden="true" />
              Remove photo
            </Button>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-md border px-4 text-sm font-semibold transition-colors hover:bg-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/35">
            <ImagePlus aria-hidden="true" className="size-4" />
            {uploads.isUploading ? 'Uploading' : 'Choose a photo'}
            <input type="file" accept={PHOTO_TYPES.join(',')} className="sr-only" onChange={pick} />
          </label>
          <GalleryButton
            place={`Attraction: ${draft.name || 'new'}`}
            backLabel="Back to the attraction"
            added={[]}
            room={1}
            limit={1}
            single
            onPick={([file]) => file && form.setValue('imageUrl', file.url, { shouldDirty: true })}
          />
        </div>
        <p className="text-sm text-muted-foreground">JPG, PNG or WebP, up to 5 MB.</p>
        {problem && <FormAlert>{problem}</FormAlert>}
      </div>
      <TextareaField
        label="Description"
        required
        rows={4}
        description={`${description.length} / 1,000`}
        error={errors.description?.message}
        {...form.register('description')}
      />
      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <p className="mr-auto text-sm text-muted-foreground">The list is saved with “Save attractions”.</p>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={uploads.isUploading}>
          Done
        </Button>
      </div>
    </form>
  )
}

export default AttractionDialog
