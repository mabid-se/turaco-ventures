'use client'

import PhotoViewer, { type ViewerPhoto } from '@/app/_components/shared/PhotoViewer'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { cn } from '@/lib/utils'
import { useState } from 'react'

export type GalleryImage = { url: string; caption?: string | null }

type PhotoGalleryProps = { name: string; images: readonly GalleryImage[] }

/** Tiles that show: three on phones, four from sm (mockups m1-03 and m1-05); the last one of each layout carries "+N". */
const PHONE_TILES = 3
const WIDE_TILES = 4
const TILE_LAYOUT = ['col-span-2 row-span-2', '', '', 'hidden sm:col-span-2 sm:block']
/** With one to three photos the tiles stretch, so the row has no empty space (spec M1-11 AC-4, AC-5). */
const FEW_TILE_LAYOUTS: Record<number, string[]> = {
  1: ['col-span-2 row-span-2 sm:col-span-4'],
  2: ['col-span-2 row-span-2', 'col-span-2 sm:row-span-2'],
  3: ['col-span-2 row-span-2', 'sm:col-span-2', 'sm:col-span-2'],
}
const OVERLAY = 'absolute inset-0 grid place-items-center bg-inverse/65 text-inverse-foreground'

const RestCount = ({ rest, className }: { rest: number; className?: string }) => (
  <span className={cn(OVERLAY, className)}>
    <span className="grid justify-items-center gap-1">
      <span className="font-heading text-4xl font-bold">{`+${rest}`}</span>
      <span className="text-sm font-semibold">Show all photos</span>
    </span>
  </span>
)

/** A destination's or a trip's photos (spec M1-03 AC-5, M1-04 AC-5): every tile opens the viewer at its photo. */
const PhotoGallery = ({ name, images }: PhotoGalleryProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  if (images.length === 0) return null

  const photos: ViewerPhoto[] = images.map((image, index) => ({
    url: image.url,
    caption: image.caption ?? null,
    alt: image.caption ?? `${name}, photo ${index + 1} of ${images.length}`,
  }))

  const layout = FEW_TILE_LAYOUTS[photos.length] ?? TILE_LAYOUT

  return (
    <section aria-labelledby="photos-title" className="mx-auto w-full max-w-page px-gutter pt-10 sm:pt-12">
      <h2 id="photos-title" className="sr-only">
        Photos
      </h2>
      <ul className="grid auto-rows-34 grid-cols-2 gap-3 sm:auto-rows-44 sm:grid-cols-4 sm:gap-4">
        {photos.slice(0, WIDE_TILES).map((photo, index) => (
          <li key={photo.url} className={layout[index]}>
            <button
              type="button"
              aria-label={`Open photo ${index + 1} of ${photos.length}: ${photo.alt}`}
              onClick={() => setOpenIndex(index)}
              className="group/photo relative block size-full cursor-zoom-in overflow-hidden rounded-2xl"
            >
              <RemotePhoto
                src={photo.url}
                alt=""
                sizes="(min-width: 640px) 50vw, 100vw"
                className="transition-transform duration-500 group-hover/photo:scale-105"
              />
              {index === PHONE_TILES - 1 && photos.length > PHONE_TILES && (
                <RestCount rest={photos.length - PHONE_TILES} className="sm:hidden" />
              )}
              {index === WIDE_TILES - 1 && photos.length > WIDE_TILES && (
                <RestCount rest={photos.length - WIDE_TILES} />
              )}
            </button>
          </li>
        ))}
      </ul>
      <PhotoViewer
        label={`Photos of ${name}`}
        title={name}
        photos={photos}
        openIndex={openIndex}
        onClose={() => setOpenIndex(null)}
      />
    </section>
  )
}

export default PhotoGallery
