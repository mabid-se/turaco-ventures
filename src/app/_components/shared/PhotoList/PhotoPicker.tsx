import { buttonVariants } from '@/app/_components/ui/button'
import { cn } from '@/lib/utils'
import { CircleAlert, ImageIcon, Upload } from 'lucide-react'
import type { ChangeEvent, DragEvent, ReactNode } from 'react'

type TitledAlertProps = { title: string; children: ReactNode }

/** A destructive notice with a bold first line, as the mockup's photo alerts. */
const TitledAlert = ({ title, children }: TitledAlertProps) => (
  <div
    role="alert"
    className="flex items-start gap-2 rounded-md border border-destructive/40 p-3 text-sm text-destructive transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
  >
    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
    <div className="min-w-0 flex-1">
      <p className="font-semibold">{title}</p>
      {children}
    </div>
  </div>
)

type PhotoPickerProps = {
  rejected: { name: string; reason: string }[]
  notSetUp: boolean
  onPick: (files: File[]) => void
  galleryButton?: ReactNode
}

/**
 * The drop area with "Choose photos" (spec M3-01 AC-2), the alert for files that were not added (AC-3) and the "not set
 * up" alert that turns adding off (AC-5).
 */
const PhotoPicker = ({ rejected, notSetUp, onPick, galleryButton }: PhotoPickerProps) => {
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    onPick(Array.from(event.currentTarget.files ?? []))
    event.currentTarget.value = ''
  }
  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    if (!notSetUp) onPick(Array.from(event.dataTransfer.files))
  }
  const count = rejected.length

  return (
    <>
      {notSetUp && (
        <TitledAlert title="Uploads are not set up yet">
          <p className="mt-1">
            Photos cannot be added until the storage settings are finished. The photos already here are safe.
          </p>
        </TitledAlert>
      )}
      <div
        role="group"
        aria-label="Add photos"
        data-disabled={notSetUp || undefined}
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
        className="flex flex-wrap items-center gap-4 rounded-xl border-2 border-dashed border-input p-4 transition-colors has-focus-visible:border-ring"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
          <Upload className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Drag photos here, or choose them</p>
          <p id="photo-rules" className="text-sm text-muted-foreground">
            JPG, PNG or WebP, up to 5 MB each. Up to 20 photos.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'cursor-pointer has-focus-visible:ring-3 has-focus-visible:ring-ring/35 has-disabled:cursor-not-allowed has-disabled:opacity-50',
            )}
          >
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              disabled={notSetUp}
              aria-describedby="photo-rules"
              onChange={onChange}
              className="sr-only"
            />
            <ImageIcon aria-hidden="true" />
            Choose photos
          </label>
          {galleryButton}
        </div>
      </div>
      {count > 0 && (
        <TitledAlert title={`${count} ${count === 1 ? 'photo was' : 'photos were'} not added`}>
          <ul className="mt-1 grid gap-1">
            {rejected.map((file, index) => (
              <li key={`${file.name}-${index}`}>
                <span className="font-semibold">{file.name}:</span> {file.reason}
              </li>
            ))}
          </ul>
        </TitledAlert>
      )}
    </>
  )
}

export default PhotoPicker
