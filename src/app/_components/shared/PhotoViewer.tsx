'use client'

import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/app/_components/ui/dialog'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { type PointerEvent, useEffect, useRef, useState } from 'react'

export type ViewerPhoto = { url: string; alt: string; caption: string | null }

export type PhotoViewerProps = {
  /** The dialog's name, for example "Photos of Riverside Hotel". */
  label: string
  /** The name shown at the top, for example "Riverside Hotel". */
  title: string
  photos: ViewerPhoto[]
  /** The photo to open at, or null while closed. */
  openIndex: number | null
  onClose: () => void
}

/** A horizontal drag of at least this many pixels moves to the next or previous photo. */
const SWIPE_PX = 40
const ARROW_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 }

type ViewerBodyProps = Pick<PhotoViewerProps, 'title' | 'photos'> & { startIndex: number }

const ViewerBody = ({ title, photos, startIndex }: ViewerBodyProps) => {
  const [index, setIndex] = useState(startIndex)
  const [dragStart, setDragStart] = useState<number | null>(null)
  const total = photos.length
  const photo = photos[index]
  const step = (by: number) => setIndex((current) => (current + by + total) % total)

  // The arrow keys work wherever focus is in the open viewer; it only exists while the dialog is open.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const by = ARROW_STEPS[event.key]
      if (by) setIndex((current) => (current + by + total) % total)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [total])
  const onPointerUp = (event: PointerEvent) => {
    if (dragStart !== null && Math.abs(event.clientX - dragStart) >= SWIPE_PX) step(event.clientX < dragStart ? 1 : -1)
    setDragStart(null)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mx-auto flex h-16 w-full max-w-page shrink-0 items-center justify-between gap-4 px-gutter">
        <p aria-hidden="true" className="truncate text-sm font-semibold">
          {title}
        </p>
        <DialogClose asChild>
          <Button type="button" variant="outline-inverse" size="icon" aria-label="Close photos">
            <X aria-hidden="true" />
          </Button>
        </DialogClose>
      </div>
      <div
        onPointerDown={(event) => setDragStart(event.clientX)}
        onPointerUp={onPointerUp}
        className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-4 sm:px-20"
      >
        {photo && (
          <figure className="flex size-full flex-col items-center justify-center gap-3">
            <div className="relative h-viewport-sm w-full sm:h-viewport-md">
              <RemotePhoto src={photo.url} alt={photo.alt} sizes="100vw" className="rounded-xl object-contain" />
            </div>
            <figcaption className="text-center text-sm text-inverse-foreground/85">
              <span className="font-semibold text-inverse-foreground tabular-nums">{`${index + 1} / ${total}`}</span>
              {photo.caption && ` · ${photo.caption}`}
            </figcaption>
          </figure>
        )}
        {total > 1 && (
          <>
            <Button
              type="button"
              variant="outline-inverse"
              size="icon"
              aria-label="Previous photo"
              onClick={() => step(-1)}
              className="absolute top-1/2 left-2 -translate-y-1/2 sm:left-6"
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline-inverse"
              size="icon"
              aria-label="Next photo"
              onClick={() => step(1)}
              className="absolute top-1/2 right-2 -translate-y-1/2 sm:right-6"
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </>
        )}
      </div>
      <div className="mx-auto flex w-full max-w-page shrink-0 justify-start gap-2 overflow-x-auto px-gutter py-4 sm:justify-center">
        {photos.map((thumb, thumbIndex) => (
          <button
            key={thumb.url}
            type="button"
            aria-label={`Photo ${thumbIndex + 1}: ${thumb.caption ?? thumb.alt}`}
            aria-current={thumbIndex === index}
            onClick={() => setIndex(thumbIndex)}
            className="relative size-14 shrink-0 cursor-pointer overflow-hidden rounded-lg opacity-55 ring-2 ring-transparent ring-offset-2 ring-offset-inverse transition hover:opacity-90 aria-current:opacity-100 aria-current:ring-primary sm:size-16"
          >
            <RemotePhoto src={thumb.url} alt="" sizes="4rem" />
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * The full-screen photo viewer (spec M1-03 AC-9, mockup m1-03): the photo with "2 / 7 · caption", previous and next
 * (buttons, arrow keys, swipe), thumbnails, "Close photos" and Escape. The openers live outside the dialog (gallery
 * tiles, card buttons), so the viewer remembers the focused element when it opens and focuses it again on close.
 */
const PhotoViewer = ({ label, title, photos, openIndex, onClose }: PhotoViewerProps) => {
  const opener = useRef<HTMLElement | null>(null)

  return (
    <Dialog open={openIndex !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        onOpenAutoFocus={() => {
          opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          opener.current?.focus()
        }}
        className="inset-0 top-0 flex max-w-none translate-y-0 flex-col gap-0 rounded-none bg-inverse/95 p-0 text-inverse-foreground ring-0 backdrop-blur sm:inset-x-0"
      >
        <DialogTitle className="sr-only">{label}</DialogTitle>
        <ViewerBody key={openIndex} title={title} photos={photos} startIndex={openIndex ?? 0} />
      </DialogContent>
    </Dialog>
  )
}

export default PhotoViewer
