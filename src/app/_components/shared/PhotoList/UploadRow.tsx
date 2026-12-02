import { Button } from '@/app/_components/ui/button'
import { cn } from '@/lib/utils'
import { ImageIcon, RotateCcw, Trash2, X } from 'lucide-react'

import { ROW_CLASS } from './PhotoRow'

export type ListUpload = { key: string; name: string; percent: number; failed: boolean }

export type UploadRowActions = {
  cancelUpload: (key: string) => void
  retryUpload: (key: string) => void
  removeUpload: (key: string) => void
}

type UploadRowProps = { upload: ListUpload; actions: UploadRowActions }

const Placeholder = () => (
  <span className="grid size-20 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
    <ImageIcon className="size-6" aria-hidden="true" />
  </span>
)

/** A failed upload keeps its row with "Upload failed", "Try again" and Remove (spec M3-01 AC-4, Q3). */
const FailedRow = ({ upload, actions }: UploadRowProps) => (
  <li className={cn(ROW_CLASS, 'border-destructive/40')}>
    <Placeholder />
    <div className="grid min-w-0 flex-1 gap-0.5 text-sm">
      <p className="truncate font-semibold">{upload.name}</p>
      <p className="text-destructive">Upload failed</p>
    </div>
    <div className="flex shrink-0 items-center gap-1 max-sm:w-full max-sm:justify-end">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={`Try again for ${upload.name}`}
        onClick={() => actions.retryUpload(upload.key)}
      >
        <RotateCcw aria-hidden="true" />
        Try again
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Remove ${upload.name}`}
        onClick={() => actions.removeUpload(upload.key)}
        className="text-destructive"
      >
        <Trash2 aria-hidden="true" />
      </Button>
    </div>
  </li>
)

/** A running upload: the file name, a progress bar with the percentage and Cancel (spec M3-01 AC-2, AC-4). */
const UploadRow = ({ upload, actions }: UploadRowProps) => {
  if (upload.failed) return <FailedRow upload={upload} actions={actions} />

  return (
    <li className={cn(ROW_CLASS, 'border-dashed')}>
      <Placeholder />
      <div className="grid min-w-0 flex-1 gap-1.5">
        <p className="flex justify-between gap-2 text-sm font-semibold">
          <span className="truncate">{upload.name}</span>
          <span className="tabular-nums">{`${upload.percent}%`}</span>
        </p>
        <progress
          aria-label={`Uploading ${upload.name}`}
          max={100}
          value={upload.percent}
          className="h-2 w-full overflow-hidden rounded-full accent-primary"
        />
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={`Cancel ${upload.name}`}
        onClick={() => actions.cancelUpload(upload.key)}
        className="max-sm:ml-auto"
      >
        <X aria-hidden="true" />
        Cancel
      </Button>
    </li>
  )
}

export default UploadRow
