import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Input } from '@/app/_components/ui/input'
import { ArrowDown, ArrowUp, Star, Trash2 } from 'lucide-react'
import { useId } from 'react'

export type ListPhoto = { key: string; url: string; caption: string }

export type PhotoRowActions = {
  caption: (key: string, caption: string) => void
  cover: (key: string) => void
  move: (key: string, by: -1 | 1) => void
  remove: (key: string) => void
}

type PhotoRowProps = { photo: ListPhoto; index: number; total: number; actions: PhotoRowActions; onOpen: () => void }

/** The row turns up gently; the list and the upload rows share it (mockup m3-03). */
export const ROW_CLASS =
  'flex flex-wrap items-center gap-3 rounded-xl border bg-card p-2 transition-opacity duration-300 motion-reduce:transition-none sm:flex-nowrap starting:opacity-0'

/**
 * One saved or uploaded photo (spec M3-01 AC-1, AC-6): the thumbnail with its number opens the viewer; the caption box;
 * "Cover" on the first, "Set as cover" on the others; Move up, Move down (off at the ends) and Remove.
 */
const PhotoRow = ({ photo, index, total, actions, onOpen }: PhotoRowProps) => {
  const id = useId()
  const n = index + 1

  return (
    <li className={ROW_CLASS}>
      <button
        type="button"
        aria-label={`Enlarge photo ${n}`}
        onClick={onOpen}
        className="group/th relative size-20 shrink-0 cursor-zoom-in overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/35"
      >
        <RemotePhoto
          src={photo.url}
          alt=""
          sizes="5rem"
          className="transition-transform duration-500 group-hover/th:scale-105 motion-reduce:transition-none"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-1 left-1 grid size-6 place-items-center rounded-full bg-card/90 text-xs font-semibold tabular-nums shadow-sm"
        >
          {n}
        </span>
      </button>
      <div className="grid min-w-0 flex-1 gap-1.5">
        <label htmlFor={id} className="sr-only">
          {`Caption for photo ${n}`}
        </label>
        <Input
          id={id}
          value={photo.caption}
          maxLength={200}
          placeholder="Caption: what is in the photo?"
          onChange={(event) => actions.caption(photo.key, event.target.value)}
        />
        <span className="flex items-center">
          {index === 0 ? (
            <Badge variant="inverse">
              <Star className="size-3" aria-hidden="true" />
              Cover
            </Badge>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={`Set photo ${n} as the cover`}
              onClick={() => actions.cover(photo.key)}
              className="-ml-2"
            >
              <Star aria-hidden="true" />
              Set as cover
            </Button>
          )}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-1 max-sm:w-full max-sm:justify-end">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Move photo ${n} up`}
          disabled={index === 0}
          onClick={() => actions.move(photo.key, -1)}
        >
          <ArrowUp aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Move photo ${n} down`}
          disabled={index === total - 1}
          onClick={() => actions.move(photo.key, 1)}
        >
          <ArrowDown aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Remove photo ${n}`}
          onClick={() => actions.remove(photo.key)}
          className="text-destructive"
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    </li>
  )
}

export default PhotoRow
