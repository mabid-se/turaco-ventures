'use client'

import { Camera, CircleAlert, ImageIcon, RotateCcw, Trash2, X } from 'lucide-react'
import { type ChangeEvent, type ReactNode, useId, useState } from 'react'

import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Button, buttonVariants } from '@/app/_components/ui/button'
import ReceiptViewer from '@/app/admin/trip-runs/[id]/_components/ReceiptViewer'
import type { ReceiptStatus, ReceiptUpload } from '@/hooks/use-receipt-upload'
import { photoSizeText } from '@/lib/expenses'
import { cn } from '@/lib/utils'
import LabelText from '@/app/_components/shared/form/LabelText'

const ACCEPT = 'image/jpeg,image/png,image/webp'
const PICKER = cn(
  buttonVariants({ variant: 'outline', size: 'lg' }),
  'flex-1 cursor-pointer has-focus-visible:ring-3 has-focus-visible:ring-ring/35',
)
const CARD =
  'flex items-center gap-3 rounded-xl border p-3 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0'

type PartProps = {
  upload: ReceiptUpload
  /** "Take photo" on the add form, "New photo" on the edit form (spec M6-04b AC-5). */
  takeLabel?: string
  /** A saved photo's line, "Added December 10th, 2026, 7:52 AM" (spec M6-04b AC-5). */
  savedLine?: string
}

/** "Take photo" opens the back camera on phones; "From gallery" picks a saved photo (AC-7). */
const Pickers = ({ upload, takeLabel = 'Take photo' }: PartProps) => {
  const hintId = useId()
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (file) upload.pick(file)
  }
  return (
    <>
      <div className="flex gap-2">
        <label className={PICKER}>
          <input
            type="file"
            accept={ACCEPT}
            capture="environment"
            aria-describedby={hintId}
            onChange={onChange}
            className="sr-only"
          />
          <Camera aria-hidden="true" />
          {takeLabel}
        </label>
        <label className={PICKER}>
          <input type="file" accept={ACCEPT} aria-describedby={hintId} onChange={onChange} className="sr-only" />
          <ImageIcon aria-hidden="true" />
          From gallery
        </label>
      </div>
      <p id={hintId} className="text-sm text-muted-foreground">
        JPEG, PNG or WebP, up to 5 MB.
      </p>
      {upload.problem && (
        <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {upload.problem}
        </p>
      )}
    </>
  )
}

const fileLine = (upload: ReceiptUpload) => upload.file && `${upload.file.name} · ${photoSizeText(upload.file.size)}`

/** The running upload: name, size, a progress bar with the percent, and "Cancel upload" (AC-7). */
const Uploading = ({ upload }: PartProps) => (
  <div className={cn(CARD, 'border-dashed')}>
    <div className="grid min-w-0 flex-1 gap-1.5">
      <p className="text-sm font-semibold">Uploading the photo…</p>
      <p className="flex justify-between gap-2 text-sm text-muted-foreground">
        <span className="truncate">{fileLine(upload)}</span>
        <span className="tabular-nums">{`${upload.percent}%`}</span>
      </p>
      <progress
        aria-label="Uploading the photo"
        max={100}
        value={upload.percent}
        className="h-2 w-full overflow-hidden rounded-full accent-primary"
      />
    </div>
    <Button type="button" variant="ghost" size="sm" onClick={upload.cancel}>
      <X aria-hidden="true" />
      Cancel upload
    </Button>
  </div>
)

/** The added photo: a thumbnail that opens the receipt viewer (AC-9, Q4 A), and "Remove the receipt photo". */
const Added = ({ upload, savedLine }: PartProps) => {
  const [isViewing, setViewing] = useState(false)
  return (
    <div className={CARD}>
      <button
        type="button"
        aria-label="View the receipt photo"
        aria-haspopup="dialog"
        onClick={() => setViewing(true)}
        className="relative size-16 shrink-0 cursor-pointer overflow-hidden rounded-lg bg-muted transition duration-150 active:scale-98 motion-reduce:transition-none"
      >
        <RemotePhoto src={upload.url} alt="" sizes="4rem" />
      </button>
      <div className="grid min-w-0 flex-1 gap-0.5 text-sm">
        <p className="font-semibold">Receipt added</p>
        <p className="truncate text-muted-foreground">{fileLine(upload) || savedLine}</p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Remove the receipt photo"
        onClick={upload.remove}
        className="text-destructive"
      >
        <Trash2 aria-hidden="true" />
      </Button>
      <ReceiptViewer title="Receipt photo" url={upload.url} open={isViewing} onClose={() => setViewing(false)} />
    </div>
  )
}

/** A failed upload: the expense can still be saved, with "Try again" and "Remove photo" (AC-8). */
const Failed = ({ upload }: PartProps) => (
  <div className={cn(CARD, 'flex-wrap border-destructive/40')}>
    <p role="alert" className="flex min-w-0 flex-1 items-start gap-2 text-sm text-destructive">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      The photo did not upload. Check the signal and try again; the expense can be saved without it.
    </p>
    <div className="flex gap-1 max-sm:w-full max-sm:justify-end">
      <Button type="button" variant="ghost" size="sm" onClick={upload.retry}>
        <RotateCcw aria-hidden="true" />
        Try again
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={upload.remove} className="text-destructive">
        Remove photo
      </Button>
    </div>
  </div>
)

const PARTS: Record<ReceiptStatus, (props: PartProps) => ReactNode> = {
  none: Pickers,
  uploading: Uploading,
  added: Added,
  failed: Failed,
}

type ReceiptPhotoProps = PartProps & {
  /** The API's message about the photo ("Upload the receipt photo first"). */
  error?: string
}

/** "Receipt photo (optional)" on the add and edit forms (spec M6-03 AC-7 to AC-9, M6-04b AC-5); the form owns it. */
const ReceiptPhoto = ({ error, ...part }: ReceiptPhotoProps) => {
  const labelId = useId()
  const Part = PARTS[part.upload.status]
  return (
    <div role="group" aria-labelledby={labelId} className="grid gap-2">
      <p id={labelId} className="text-sm font-medium">
        <LabelText text="Receipt photo (optional)" />
      </p>
      <Part {...part} />
      {error && (
        <p className="flex items-start gap-2 text-sm text-destructive">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}

export default ReceiptPhoto
