import { Button } from '@/app/_components/ui/button'
import type { GalleryUpload, GalleryUploads } from '@/hooks/use-gallery-uploads'
import { photoSizeText } from '@/lib/expenses'
import { CircleAlert, CircleCheck, Film, ImageIcon, RefreshCw, Upload, X } from 'lucide-react'
import type { ReactNode } from 'react'

const FADE = 'transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0'

const filesText = (count: number) => `${count} ${count === 1 ? 'file' : 'files'}`

/** "Uploading: 1 of 3 added", "2 of 3 added, 1 failed" or "3 files added". */
function panelTitle(rows: GalleryUpload[], isUploading: boolean) {
  const added = rows.filter((row) => row.status === 'added').length
  const failed = rows.filter((row) => row.status === 'failed').length
  if (isUploading) return `Uploading: ${added} of ${rows.length} added`
  if (failed > 0) return `${added} of ${rows.length} added, ${failed} failed`
  return `${filesText(added)} added`
}

const Progress = ({ row }: { row: GalleryUpload }) => (
  <div className="mt-1.5 flex items-center gap-3">
    <progress
      aria-label={`Uploading ${row.name}`}
      max={100}
      value={row.percent}
      className="h-2 w-full overflow-hidden rounded-full accent-primary"
    />
    <span className="text-sm text-muted-foreground tabular-nums">{`${row.percent}%`}</span>
  </div>
)

/** What is under a file's name, by its status. */
const DETAIL: Record<GalleryUpload['status'], (row: GalleryUpload) => ReactNode> = {
  waiting: () => <p className="text-sm text-muted-foreground">Waiting</p>,
  uploading: (row) => <Progress row={row} />,
  saving: (row) => <Progress row={row} />,
  added: (row) => <p className="text-sm text-muted-foreground">{photoSizeText(row.sizeBytes)}</p>,
  failed: () => (
    <p className="flex items-center gap-1.5 text-sm font-semibold text-destructive">
      <CircleAlert aria-hidden="true" className="size-4" />
      Upload failed
    </p>
  ),
}

type RowProps = { row: GalleryUpload; uploads: GalleryUploads }

const UploadRow = ({ row, uploads }: RowProps) => {
  const Icon = row.isVideo ? Film : ImageIcon
  const canCancel = row.status !== 'added' && row.status !== 'saving'
  return (
    <li className={`flex flex-wrap items-center gap-3 py-3 ${FADE}`}>
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{row.name}</p>
        {DETAIL[row.status](row)}
      </div>
      {row.status === 'added' && (
        <span className="flex items-center gap-1.5 text-sm font-semibold text-success">
          <CircleCheck aria-hidden="true" className="size-4" />
          Added
        </span>
      )}
      {row.status === 'failed' && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={`Try again for ${row.name}`}
          onClick={() => uploads.retry(row.key)}
        >
          <RefreshCw aria-hidden="true" />
          Try again
        </Button>
      )}
      {canCancel && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Cancel ${row.name}`}
          onClick={() => uploads.cancel(row.key)}
        >
          Cancel
        </Button>
      )}
    </li>
  )
}

type NoticeProps = { title: string; children: ReactNode; onClose?: () => void }

const Notice = ({ title, children, onClose }: NoticeProps) => (
  <div
    role="alert"
    className={`mt-6 flex items-start gap-3 rounded-md border border-destructive/40 p-3 text-sm text-destructive ${FADE}`}
  >
    <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
    <div className="min-w-0 flex-1">
      <p className="font-semibold">{title}</p>
      {children}
    </div>
    {onClose && (
      <Button type="button" variant="ghost" size="icon" aria-label="Close" onClick={onClose} className="-mt-2 -mr-2">
        <X aria-hidden="true" />
      </Button>
    )}
  </div>
)

/** The uploads of this visit, the refused files, and the "not set up" notice (spec M9-04 AC-3, mockup `m9-04`). */
const UploadPanel = ({ uploads }: { uploads: GalleryUploads }) => {
  const { uploads: rows, rejected, notSetUp, isUploading } = uploads
  const isDone = rows.length > 0 && rows.every((row) => row.status === 'added')

  return (
    <>
      {notSetUp && (
        <Notice title="Uploads are not set up yet">
          <p className="mt-1">
            Files cannot be added until the storage settings are finished. The files already here are safe.
          </p>
        </Notice>
      )}
      {rejected.length > 0 && (
        <Notice
          title={`${filesText(rejected.length)} ${rejected.length === 1 ? 'was' : 'were'} not added`}
          onClose={uploads.dismissRejected}
        >
          <ul className="mt-1 grid gap-1">
            {rejected.map((file, index) => (
              <li key={`${file.name}-${index}`}>
                <span className="font-semibold">{file.name}:</span> {file.reason}
              </li>
            ))}
          </ul>
        </Notice>
      )}
      {rows.length > 0 && (
        <section
          aria-label="Uploads"
          className={`mt-6 rounded-2xl border bg-card px-4 py-3 text-card-foreground shadow-sm sm:px-5 ${FADE}`}
        >
          <div className="flex min-h-11 items-center justify-between gap-3">
            <h2 aria-live="polite" className="font-sans text-base font-semibold">
              {panelTitle(rows, isUploading)}
            </h2>
            {isDone && (
              <Button type="button" variant="ghost" size="icon" aria-label="Close" onClick={uploads.dismiss}>
                <X aria-hidden="true" />
              </Button>
            )}
          </div>
          {isDone && (
            <p className="pb-2 text-sm text-muted-foreground">
              Open a file below to add its caption, so others can find it.
            </p>
          )}
          {!isDone && (
            <ul className="divide-y">
              {rows.map((row) => (
                <UploadRow key={row.key} row={row} uploads={uploads} />
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  )
}

/** Covers the page while files are dragged over it. */
export const DropOverlay = () => (
  <div
    className={`pointer-events-none fixed inset-0 z-50 grid place-items-center bg-inverse/70 p-6 backdrop-blur-sm ${FADE}`}
  >
    <div className="grid w-full max-w-xl justify-items-center gap-3 rounded-2xl border-2 border-dashed border-primary bg-card px-6 py-14 text-center text-card-foreground shadow-lg">
      <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
        <Upload aria-hidden="true" className="size-7" />
      </span>
      <p className="text-lg font-semibold">Drop the files to upload them</p>
      <p className="text-sm text-muted-foreground">
        JPG, PNG or WebP up to 5 MB, MP4 up to 50 MB. Up to 20 files at once.
      </p>
    </div>
  </div>
)

export default UploadPanel
