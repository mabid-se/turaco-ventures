import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { type MediaFile, usedLine } from '@/lib/gallery'
import { EyeOff, Film, Play } from 'lucide-react'
import { useState } from 'react'

const GRID =
  'grid grid-cols-2 gap-x-3 gap-y-5 p-4 sm:grid-cols-3 sm:gap-x-4 sm:p-5 lg:grid-cols-4 xl:grid-cols-5 data-[refreshing=true]:opacity-60'

/** The video's first frame over a film icon, which stays when the browser gives no frame (spec M9-04 Decisions). */
const VideoFrame = ({ url }: { url: string }) => {
  const [hasFrame, setHasFrame] = useState(false)
  return (
    <span className="grid size-full place-items-center bg-inverse text-inverse-muted">
      <Film aria-hidden="true" className="size-10" />
      <video
        src={`${url}#t=0.1`}
        preload="metadata"
        muted
        playsInline
        tabIndex={-1}
        aria-hidden="true"
        data-ready={hasFrame}
        onLoadedData={() => setHasFrame(true)}
        className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 data-[ready=true]:opacity-100 motion-reduce:transition-none"
      />
    </span>
  )
}

const Picture = ({ file }: { file: MediaFile }) => {
  if (file.type === 'video') return <VideoFrame url={file.url} />
  return (
    <RemotePhoto
      src={file.url}
      alt=""
      sizes="(min-width: 1280px) 14rem, (min-width: 640px) 33vw, 50vw"
      className="transition-transform duration-500 group-hover/card:scale-105 motion-reduce:transition-none"
    />
  )
}

/** One file as a button (spec M9-04 AC-1): the picture with its marks, the caption and where it is used. */
const FileCard = ({ file, onOpen }: { file: MediaFile; onOpen: () => void }) => (
  <li className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
    <button
      type="button"
      onClick={onOpen}
      className="group/card grid w-full cursor-pointer grid-cols-1 gap-2 rounded-xl text-left transition duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-98 motion-reduce:transition-none"
    >
      <span className="relative block aspect-4/3 overflow-hidden rounded-xl bg-muted shadow-sm">
        <Picture file={file} />
        <span className="absolute bottom-2 left-2 flex gap-1">
          {file.type === 'video' && (
            <Badge variant="inverse">
              <Play aria-hidden="true" className="size-3.5" />
              Video
            </Badge>
          )}{' '}
          {file.hidden && (
            <Badge variant="inverse">
              <EyeOff aria-hidden="true" className="size-3.5" />
              Hidden
            </Badge>
          )}
        </span>
      </span>{' '}
      <span className="grid grid-cols-1 gap-0.5 px-1 pb-1">
        <span
          data-empty={!file.caption}
          className="line-clamp-2 text-sm font-semibold data-[empty=true]:text-muted-foreground"
        >
          {file.caption ?? 'No caption'}
        </span>{' '}
        <span className="text-sm text-muted-foreground">{usedLine(file.usedCount)}</span>
      </span>
    </button>
  </li>
)

type FileCardsProps = {
  rows: MediaFile[]
  isLoading: boolean
  isRefreshing: boolean
  onOpen: (id: string) => void
}

const FileCards = ({ rows, isLoading, isRefreshing, onOpen }: FileCardsProps) => {
  if (isLoading) {
    return (
      <div role="status" aria-label="Loading the gallery" className={GRID}>
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className="grid gap-2">
            <Skeleton className="aspect-4/3 rounded-xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    )
  }
  return (
    <ul aria-label="Files" aria-busy={isRefreshing} data-refreshing={isRefreshing} className={GRID}>
      {rows.map((file) => (
        <FileCard key={file.id} file={file} onOpen={() => onOpen(file.id)} />
      ))}
    </ul>
  )
}

export default FileCards
