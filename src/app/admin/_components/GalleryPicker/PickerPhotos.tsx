import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { useGalleryPhotos } from '@/hooks/use-gallery'
import type { MediaFile } from '@/lib/gallery'
import { photoKey } from '@/lib/photos'
import { Check, ImageIcon, SearchX } from 'lucide-react'
import { useId } from 'react'

const GRID = 'grid grid-cols-2 gap-x-3 gap-y-4 p-4 sm:grid-cols-4 sm:p-5'

type PickerPhotosProps = {
  photos: ReturnType<typeof useGalleryPhotos>
  /** The addresses already in the place's list. */
  added: string[]
  single: boolean
  picked: MediaFile[]
  /** No more photos fit: only picked ones can still be changed. */
  isFull: boolean
  onToggle: (file: MediaFile) => void
}

type ChoiceProps = {
  file: MediaFile
  group: string
  type: 'checkbox' | 'radio'
  isAdded: boolean
  isPicked: boolean
  isOff: boolean
  onToggle: () => void
}

/** One photo as a checkbox, or a radio button where one photo is taken (mockup `m9-04`). */
const Choice = ({ file, group, type, isAdded, isPicked, isOff, onToggle }: ChoiceProps) => (
  <li className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
    <label className="group/pick grid cursor-pointer grid-cols-1 gap-1.5 rounded-xl has-disabled:cursor-not-allowed has-disabled:opacity-60">
      <span className="relative block aspect-square overflow-hidden rounded-xl bg-muted ring-ring ring-offset-2 ring-offset-card group-has-checked/pick:ring-3 group-has-focus-visible/pick:ring-3">
        <input
          type={type}
          name={group}
          checked={isPicked}
          disabled={isOff || isAdded}
          onChange={onToggle}
          className="peer sr-only"
        />
        <RemotePhoto src={file.url} alt="" sizes="(min-width: 640px) 11rem, 50vw" />
        {isAdded && (
          <Badge variant="inverse" className="absolute bottom-2 left-2">
            Already added
          </Badge>
        )}
        {!isAdded && (
          <span
            aria-hidden="true"
            className="absolute top-2 right-2 grid size-7 place-items-center rounded-full border-2 border-card bg-inverse/40 text-transparent shadow-sm transition-colors peer-checked:bg-primary peer-checked:text-primary-foreground motion-reduce:transition-none"
          >
            <Check className="size-4" />
          </span>
        )}
      </span>{' '}
      <span
        data-empty={!file.caption}
        className="line-clamp-2 px-0.5 text-sm font-semibold data-[empty=true]:text-muted-foreground"
      >
        {file.caption ?? 'No caption'}
      </span>
    </label>
  </li>
)

/** The photos to choose from, or the loading, empty, no-match and error states (spec M9-04 AC-9). */
const PickerPhotos = ({ photos, added, single, picked, isFull, onToggle }: PickerPhotosProps) => {
  const group = useId()
  const { list, search, page } = photos

  if (list.isError) {
    return (
      <div className="p-4">
        <ErrorState
          title="We could not load the photos"
          message="We could not reach the server. Please try again in a minute."
          onRetry={() => void list.refetch()}
        />
      </div>
    )
  }
  if (!list.data) {
    return (
      <div role="status" aria-label="Loading the photos" className={GRID}>
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="aspect-square rounded-xl" />
        ))}
      </div>
    )
  }
  const { data: files, meta } = list.data
  if (meta.total === 0 && search) {
    return (
      <div className="p-4">
        <EmptyState icon={<SearchX />} title="No photos match" description="Try another word." />
      </div>
    )
  }
  if (meta.total === 0) {
    return (
      <div className="p-4">
        <EmptyState
          icon={<ImageIcon />}
          title="No photos yet"
          description="Go back and upload a photo. It joins the gallery too."
        />
      </div>
    )
  }

  const addedKeys = new Set(added.map(photoKey))
  const isPicked = (file: MediaFile) => picked.some(({ id }) => id === file.id)
  return (
    <>
      <ul aria-label="Photos" className={GRID}>
        {files.map((file) => (
          <Choice
            key={file.id}
            file={file}
            group={group}
            type={single ? 'radio' : 'checkbox'}
            isAdded={addedKeys.has(photoKey(file.url))}
            isPicked={isPicked(file)}
            isOff={isFull && !isPicked(file)}
            onToggle={() => onToggle(file)}
          />
        ))}
      </ul>
      <ListPages
        page={page}
        pageCount={Math.ceil(meta.total / meta.pageSize)}
        pageSize={meta.pageSize}
        total={meta.total}
        isPaging={list.isPlaceholderData}
        onPageChange={photos.onPage}
      />
    </>
  )
}

export default PickerPhotos
