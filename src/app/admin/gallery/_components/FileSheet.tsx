'use client'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/app/_components/ui/sheet'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { useMediaActions, useMediaFile } from '@/hooks/use-gallery'
import { useMediaQuery } from '@/hooks/use-media-query'
import { ApiError } from '@/lib/api'
import type { Role } from '@/lib/auth'
import { photoSizeText } from '@/lib/expenses'
import { formatDateTime } from '@/lib/format/formatDate'
import { type MediaDetail, type MediaFile, mediaPageLink, type MediaUse, usedLine } from '@/lib/gallery'
import { Bed, Bus, ChevronRight, FileText, LinkIcon, type LucideIcon, MapPin, Route, SearchX } from 'lucide-react'
import Link from 'next/link'
import { type ReactNode, useId } from 'react'
import { toast } from 'sonner'

import CaptionForm from './CaptionForm'
import FileActions from './FileActions'

const KINDS: Record<MediaUse['kind'], { label: string; icon: LucideIcon }> = {
  destination: { label: 'Destination', icon: MapPin },
  trip: { label: 'Trip', icon: Route },
  hotel: { label: 'Hotel', icon: Bed },
  vehicle: { label: 'Vehicle', icon: Bus },
  quotation: { label: 'Quotation', icon: FileText },
}

/** The photo large, or the video with its controls (AC-4). */
const Preview = ({ file }: { file: MediaFile }) => {
  if (file.type === 'video') {
    return (
      // eslint-disable-next-line jsx-a11y/media-has-caption -- the gallery stores no subtitle files
      <video
        controls
        preload="metadata"
        src={file.url}
        aria-label={file.caption ?? 'Video without a caption'}
        className="aspect-video w-full rounded-xl bg-inverse"
      />
    )
  }
  return (
    <div className="relative aspect-4/3 max-h-96 w-full overflow-hidden rounded-xl bg-muted">
      <RemotePhoto
        src={file.url}
        alt={file.caption ?? 'Photo without a caption'}
        sizes="(min-width: 640px) 32rem, 100vw"
        className="object-contain"
      />
    </div>
  )
}

const UseRow = ({ use }: { use: MediaUse }) => {
  const { label, icon: Icon } = KINDS[use.kind]
  return (
    <li>
      <Link
        href={mediaPageLink(use)}
        className="flex min-h-14 items-center gap-3 rounded-lg px-2 transition-colors hover:bg-accent motion-reduce:transition-none"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
          <Icon aria-hidden="true" className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{use.name}</span>{' '}
          <span className="block text-sm text-muted-foreground">{label}</span>
        </span>{' '}
        {use.isArchived && <Badge variant="outline">Archived</Badge>}
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </Link>
    </li>
  )
}

const UsedOn = ({ file }: { file: MediaDetail }) => {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId}>
      <h3 id={titleId} className="font-sans text-base font-semibold">
        {usedLine(file.uses.length)}
      </h3>
      {file.uses.length === 0 && (
        <p className="mt-1 text-sm text-muted-foreground">{`No page uses this ${file.type}.`}</p>
      )}
      <ul className="-mx-2 mt-1 grid empty:hidden">
        {file.uses.map((use) => (
          <UseRow key={use.path} use={use} />
        ))}
      </ul>
    </section>
  )
}

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div>
    <dt className="text-sm text-muted-foreground">{term}</dt>
    <dd className="font-semibold">{children}</dd>
  </div>
)

const TYPE_NAMES = { photo: 'Photo', video: 'Video (MP4)' } as const

const copyAddress = async (url: string) => {
  try {
    await navigator.clipboard.writeText(url)
    toast.success('Address copied', { description: 'Anyone with this address can open the file.' })
  } catch {
    toast.error('The address was not copied', { description: 'Your browser did not allow it. Please try again.' })
  }
}

type FileSheetProps = { id: string; role: Role; onClose: () => void }

const FileBody = ({ file, role, onClose }: { file: MediaDetail } & Omit<FileSheetProps, 'id'>) => {
  const actions = useMediaActions(file.id)
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4 transition-opacity duration-300 *:shrink-0 motion-reduce:transition-none sm:p-5 starting:opacity-0">
        <Preview file={file} />
        <CaptionForm file={file} save={actions.caption} />
        <UsedOn file={file} />
        <dl className="grid grid-cols-2 gap-4 border-t pt-5">
          <Fact term="Type">{TYPE_NAMES[file.type]}</Fact>
          <Fact term="Size">{photoSizeText(file.sizeBytes)}</Fact>
          <Fact term="Uploaded">{formatDateTime(file.uploadedAt)}</Fact>
          <Fact term="Uploaded by">
            {file.uploadedBy?.name ?? <span className="font-normal text-muted-foreground">Not known</span>}
          </Fact>
        </dl>
        <Button
          type="button"
          variant="outline"
          onClick={() => void copyAddress(file.url)}
          className="w-full sm:w-auto sm:self-start"
        >
          <LinkIcon aria-hidden="true" />
          Copy address
        </Button>
      </div>
      <FileActions file={file} role={role} actions={actions} onRemoved={onClose} />
    </>
  )
}

/**
 * One file in a side sheet, a bottom sheet on phones (spec M9-04 AC-4 to AC-8, mockup `m9-04`). A file that was removed,
 * or that this role may not see, answers 404.
 */
const FileSheet = ({ id, role, onClose }: FileSheetProps) => {
  const file = useMediaFile(id)
  const isWide = useMediaQuery('(width >= 40rem)')
  const isMissing = file.error instanceof ApiError && file.error.status === 404

  const body = () => {
    if (isMissing) {
      return (
        <div className="p-4 sm:p-5">
          <EmptyState
            icon={<SearchX />}
            title="File not found"
            description="It was removed, or you cannot open it."
            action={
              <Button type="button" variant="outline" onClick={onClose}>
                Back to the gallery
              </Button>
            }
          />
        </div>
      )
    }
    if (file.data) return <FileBody file={file.data} role={role} onClose={onClose} />
    if (file.error) {
      return (
        <div className="p-4 sm:p-5">
          <ErrorState
            title="We could not load the file"
            message={file.error.message}
            onRetry={() => void file.refetch()}
          />
        </div>
      )
    }
    return <Skeleton role="status" aria-label="Loading the file" className="m-4 h-96 rounded-xl sm:m-5" />
  }

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={isWide ? 'right' : 'bottom'}
        aria-describedby={undefined}
        className="gap-0 overflow-hidden bg-card p-0 text-base text-card-foreground data-[side=bottom]:max-h-viewport-xl data-[side=bottom]:rounded-t-2xl data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        <div className="border-b px-4 py-4 pr-12 sm:px-5">
          <SheetTitle className="font-sans text-lg font-semibold">File</SheetTitle>
        </div>
        {body()}
      </SheetContent>
    </Sheet>
  )
}

export default FileSheet
