'use client'

import MoneyText from '@/app/_components/shared/MoneyText'
import PhotoViewer, { type ViewerPhoto } from '@/app/_components/shared/PhotoViewer'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Carousel, type CarouselApi, CarouselContent, CarouselItem } from '@/app/_components/ui/carousel'
import { cn } from '@/lib/utils'
import type { schemas } from '@/types/schemas'
import { ChevronLeft, ChevronRight, Expand, MapPin } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { z } from 'zod'

export type HotelCardHotel = z.infer<typeof schemas.PublicHotelListItemDto>

type HotelCardProps = {
  hotel: HotelCardHotel
  /** "Get a quote": the quote form link until M1-05 replaces it with the quote dialog (spec M1-03 Decision 1). */
  quoteHref: string
}

const STEP_BUTTON =
  'absolute top-1/2 -translate-y-1/2 transition-opacity pointer-fine:opacity-0 pointer-fine:group-focus-within/photos:opacity-100 pointer-fine:group-hover/photos:opacity-100'

/** The hotel's photos with captions as alt text, or "<hotel>, photo 3 of 4" without one (spec M1-03 AC-9). */
const hotelPhotos = (hotel: HotelCardHotel): ViewerPhoto[] =>
  hotel.images.map((image, index, all) => ({
    url: image.url,
    caption: image.caption ?? null,
    alt: image.caption ?? `${hotel.name}, photo ${index + 1} of ${all.length}`,
  }))

/**
 * The one hotel card for every page that lists hotels (spec M1-03 AC-9, M1 milestone): a swipeable photo carousel
 * (shadcn Carousel on Embla, no autoplay) with previous, next, dots and "2 / 4", "View all photos" in the photo viewer,
 * the facts, the price and "Get a quote".
 */
const HotelCard = ({ hotel, quoteHref }: HotelCardProps) => {
  const photos = hotelPhotos(hotel)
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
    <article className="group/card relative flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
      <Carousel
        setApi={setApi}
        opts={{ loop: true }}
        aria-label={`Photos of ${hotel.name}`}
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
          <MapPin className="size-3.5" aria-hidden="true" />
          {hotel.destination.name}
        </Badge>
        {photos.length > 0 && (
          <Button
            type="button"
            variant="inverse"
            size="icon"
            aria-label={`View all ${photos.length} photos of ${hotel.name}`}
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
              aria-label={`Previous photo of ${hotel.name}`}
              onClick={() => api?.scrollPrev()}
              className={cn(STEP_BUTTON, 'left-2')}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="inverse"
              size="icon"
              aria-label={`Next photo of ${hotel.name}`}
              onClick={() => api?.scrollNext()}
              className={cn(STEP_BUTTON, 'right-2')}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </>
        )}
      </Carousel>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-h3">{hotel.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{hotel.address}</p>
        {hotel.amenities.length > 0 && (
          <ul aria-label="Facts" className="mt-4 flex flex-wrap gap-1.5">
            {hotel.amenities.slice(0, 3).map((amenity) => (
              <li key={amenity}>
                <Badge variant="secondary">{amenity}</Badge>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-end justify-between gap-3 border-t pt-4">
            <p>
              <span className="block text-xs text-muted-foreground">
                {hotel.startingPrice === null ? 'Rates' : 'From, per night'}
              </span>
              <MoneyText amount={hotel.startingPrice} className="font-heading text-2xl font-bold" />
            </p>
            <Button asChild variant="outline">
              <Link href={quoteHref} aria-label={`Get a quote for ${hotel.name}`}>
                Get a quote
              </Link>
            </Button>
          </div>
        </div>
      </div>
      <PhotoViewer
        label={`Photos of ${hotel.name}`}
        title={hotel.name}
        photos={photos}
        openIndex={viewerIndex}
        onClose={() => setViewerIndex(null)}
      />
    </article>
  )
}

export default HotelCard
