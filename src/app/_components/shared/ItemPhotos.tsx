'use client'

import PhotoViewer, { type ViewerPhoto } from '@/app/_components/shared/PhotoViewer'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Carousel, type CarouselApi, CarouselContent, CarouselItem } from '@/app/_components/ui/carousel'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'

export type ItemImage = { url: string; caption?: string | null }

type ItemPhotosProps = {
  /** The hotel or vehicle name, used in every label ("Photos of Riverside Hotel"). */
  name: string
  images: ItemImage[]
  /** The badge on the top left of the photo: the hotel's destination or the vehicle's type. */
  badge: ReactNode
}

const STEP_BUTTON =
  'absolute top-1/2 -translate-y-1/2 transition-opacity pointer-fine:opacity-0 pointer-fine:group-focus-within/photos:opacity-100 pointer-fine:group-hover/photos:opacity-100'

/** The photos with captions as alt text, or "<name>, photo 3 of 4" without one (spec M1-03 AC-9). */
const viewerPhotos = (name: string, images: ItemImage[]): ViewerPhoto[] =>
  images.map((image, index, all) => ({
    url: image.url,
    caption: image.caption ?? null,
    alt: image.caption ?? `${name}, photo ${index + 1} of ${all.length}`,
  }))

/**
 * The card photo carousel shared by the hotel and vehicle cards (spec M1-03 AC-9, M1-05 AC-4): swipe (shadcn Carousel
 * on Embla, no autoplay), previous and next, dots and "2 / 4", "View all photos" in the photo viewer on the current
 * photo. No controls with one photo, the neutral block with none.
 */
const ItemPhotos = ({ name, images, badge }: ItemPhotosProps) => {
  const photos = viewerPhotos(name, images)
  const [api, setApi] = useState<CarouselApi>()
  const [index, setIndex] = useState(0)
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)
  const hasSteps = photos.length > 1

  useEffect(() => {
    if (!api) return
    const onSelect = () => setIndex(api.selectedScrollSnap())
    api.on('select', onSelect)
    return () => {
      api.off('select', onSelect)
    }
  }, [api])

  return (
    <>
      <Carousel
        setApi={setApi}
        opts={{ loop: true }}
        aria-label={`Photos of ${name}`}
        className="group/photos aspect-4/3 touch-pan-y overflow-hidden bg-muted"
      >
        <CarouselContent viewportClassName="h-full" className="ml-0 h-full">
          {photos.map((photo, photoIndex) => (
            <CarouselItem
              key={photo.url}
              aria-label={`${photoIndex + 1} of ${photos.length}`}
              className="relative h-full pl-0"
            >
              <RemotePhoto
                src={photo.url}
                alt={photo.alt}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              />
            </CarouselItem>
          ))}
        </CarouselContent>
        {photos.length === 0 && <RemotePhoto src={null} alt="" sizes="1px" />}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-inverse/60 to-transparent" />
        <Badge variant="inverse" className="absolute top-3 left-3">
          {badge}
        </Badge>
        {photos.length > 0 && (
          <Button
            type="button"
            variant="inverse"
            size="icon"
            aria-label={`View all ${photos.length} photos of ${name}`}
            onClick={() => setViewerIndex(index)}
            className="absolute top-3 right-3"
          >
            <Expand aria-hidden="true" />
          </Button>
        )}
        {hasSteps && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5"
            >
              {photos.map((photo, photoIndex) => (
                <span
                  key={photo.url}
                  data-active={photoIndex === index}
                  className="h-1.5 w-1.5 rounded-full bg-inverse-foreground/60 transition-all data-[active=true]:w-4 data-[active=true]:bg-inverse-foreground"
                />
              ))}
            </span>
            <Badge variant="inverse" aria-live="polite" className="absolute right-3 bottom-3 tabular-nums">
              {`${index + 1} / ${photos.length}`}
            </Badge>
            <Button
              type="button"
              variant="inverse"
              size="icon"
              aria-label={`Previous photo of ${name}`}
              onClick={() => api?.scrollPrev()}
              className={cn(STEP_BUTTON, 'left-2')}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="inverse"
              size="icon"
              aria-label={`Next photo of ${name}`}
              onClick={() => api?.scrollNext()}
              className={cn(STEP_BUTTON, 'right-2')}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </>
        )}
      </Carousel>
      <PhotoViewer
        label={`Photos of ${name}`}
        title={name}
        photos={photos}
        openIndex={viewerIndex}
        onClose={() => setViewerIndex(null)}
      />
    </>
  )
}

export default ItemPhotos
