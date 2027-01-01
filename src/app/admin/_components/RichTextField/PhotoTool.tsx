import { CircleAlert, ImagePlus, Images, LoaderCircle, Upload } from 'lucide-react'
import { type ChangeEvent, type FormEvent, useId, useRef, useState } from 'react'

import { Button } from '@/app/_components/ui/button'
import { DropdownMenuItem } from '@/app/_components/ui/dropdown-menu'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import { Popover, PopoverAnchor, PopoverContent } from '@/app/_components/ui/popover'
import { useGalleryPicker } from '@/app/admin/_components/GalleryPicker/PickerHost'
import type { PendingPhoto, TextPhotos } from '@/hooks/use-text-photos'
import { PHOTO_TYPES } from '@/lib/photos'
import { MAX_TEXT_PHOTOS } from '@/lib/rich-text'

import ToolButton from './ToolButton'
import { ITEM, ToolMenu } from './ToolMenus'

/** "Describe this photo" (AC-5): the short description is read aloud and shown if the photo cannot load. */
const Describe = ({ pending, photos }: { pending: PendingPhoto; photos: TextPhotos }) => {
  const [alt, setAlt] = useState(pending.caption)
  const inputId = useId()
  const titleId = useId()
  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    event.stopPropagation()
    photos.confirm(alt)
  }
  return (
    <form role="dialog" aria-labelledby={titleId} className="grid gap-3" onSubmit={onSubmit}>
      <p id={titleId} className="text-sm font-semibold">
        Describe this photo
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- a small preview (a blob address, or the gallery's), not a page photo */}
      <img src={pending.preview} alt="" className="aspect-video w-full rounded-lg object-cover" />
      <Label htmlFor={inputId}>Short description</Label>
      <Input id={inputId} maxLength={200} value={alt} onChange={(event) => setAlt(event.currentTarget.value)} />
      <p className="text-sm text-muted-foreground">
        {!pending.file && 'Filled from the gallery caption. '}
        Read aloud by screen readers and shown if the photo cannot load.
      </p>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={photos.close}>
          Cancel
        </Button>
        <Button type="submit">Add photo</Button>
      </div>
    </form>
  )
}

type PhotoButtonProps = { photos: TextPhotos; label: string; onUpload: () => void }

/** Uploads at once, or asks "Upload a photo" or "Choose from gallery" when the person may open the gallery (M9-04). */
const PhotoButton = ({ photos, label, onUpload }: PhotoButtonProps) => {
  const openPicker = useGalleryPicker()
  if (!openPicker) {
    return <ToolButton name="Photo" icon={ImagePlus} disabled={photos.notSetUp || photos.isBusy} onClick={onUpload} />
  }
  const choose = () =>
    openPicker({
      place: label,
      backLabel: 'Back to the text',
      added: [],
      room: photos.room(),
      limit: MAX_TEXT_PHOTOS,
      single: true,
      onPick: ([file]) => file && photos.pickFromGallery(file),
    })
  return (
    <ToolMenu name="Photo" width="w-60" trigger={<ImagePlus aria-hidden="true" />} disabled={photos.isBusy}>
      <DropdownMenuItem className={ITEM} disabled={photos.notSetUp} onSelect={onUpload}>
        <Upload aria-hidden="true" />
        Upload a photo
      </DropdownMenuItem>
      <DropdownMenuItem className={ITEM} onSelect={choose}>
        <Images aria-hidden="true" />
        Choose from gallery
      </DropdownMenuItem>
    </ToolMenu>
  )
}

/** The Photo button: takes one JPG, PNG or WebP, or a gallery photo, then asks for its description (AC-5). */
const PhotoTool = ({ photos, label }: { photos: TextPhotos; label: string }) => {
  const input = useRef<HTMLInputElement>(null)
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    photos.pick(event.currentTarget.files?.[0])
    event.currentTarget.value = ''
  }
  return (
    <Popover open={photos.pending !== null} onOpenChange={(open) => !open && photos.close()}>
      <PopoverAnchor asChild>
        <span className="inline-flex">
          <PhotoButton photos={photos} label={label} onUpload={() => input.current?.click()} />
        </span>
      </PopoverAnchor>
      <input
        ref={input}
        type="file"
        accept={PHOTO_TYPES.join(',')}
        aria-label="Choose a photo"
        tabIndex={-1}
        className="sr-only"
        onChange={onChange}
      />
      {/* Focus comes back to the file input when the picker closes: that must not close this step. */}
      <PopoverContent align="end" className="w-72 sm:w-80" onFocusOutside={(event) => event.preventDefault()}>
        {photos.pending && <Describe key={photos.pending.preview} pending={photos.pending} photos={photos} />}
      </PopoverContent>
    </Popover>
  )
}

/** Under the toolbar: refused files (M3-01 texts), "not set up", and each upload with its progress (AC-5). */
export const PhotoStatus = ({ photos }: { photos: TextPhotos }) => (
  <>
    {photos.refused.length > 0 && (
      <div role="alert" className="grid gap-1 border-b px-3.5 py-2.5 text-sm text-destructive">
        {photos.refused.map((file) => (
          <p key={file.name} className="flex items-start gap-2">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-semibold">{file.name}</strong>: {file.reason}
            </span>
          </p>
        ))}
      </div>
    )}
    {photos.notSetUp && (
      <p role="alert" className="border-b px-3.5 py-2.5 text-sm text-destructive">
        Uploads are not set up yet, so photos cannot be added.
      </p>
    )}
    {photos.problem && (
      <p role="alert" className="border-b px-3.5 py-2.5 text-sm text-destructive">
        {photos.problem}
      </p>
    )}
    {photos.uploads.map((upload) => (
      <div key={upload.key} className="flex items-center gap-3 border-b px-3.5 py-2.5">
        <LoaderCircle
          data-failed={upload.failed || undefined}
          className="size-5 shrink-0 animate-spin text-muted-foreground data-failed:hidden motion-reduce:animate-none"
          aria-hidden="true"
        />
        <div className="grid min-w-0 flex-1 gap-1.5">
          <p className="flex justify-between gap-2 text-sm">
            <span className="truncate font-medium">{upload.name}</span>
            <span className="text-muted-foreground tabular-nums">
              {upload.failed ? 'Upload failed' : `${upload.percent}%`}
            </span>
          </p>
          <progress
            aria-label={`Uploading ${upload.name}`}
            max={100}
            value={upload.percent}
            className="h-1.5 w-full overflow-hidden rounded-full accent-primary"
          />
        </div>
        {upload.failed && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Try again for ${upload.name}`}
            onClick={() => photos.retry(upload.key)}
          >
            Try again
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Cancel ${upload.name}`}
          onClick={() => photos.cancel(upload.key)}
        >
          Cancel
        </Button>
      </div>
    ))}
  </>
)

export default PhotoTool
