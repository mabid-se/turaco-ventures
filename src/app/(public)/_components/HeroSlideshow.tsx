'use client'

import { Button } from '@/app/_components/ui/button'
import { Carousel, type CarouselApi, CarouselContent, CarouselItem } from '@/app/_components/ui/carousel'
import { SLIDESHOW_DELAY_MS, useSlideshow } from '@/hooks/use-slideshow'
import { HERO_SLIDES } from '@/lib/constants'
import Autoplay from 'embla-carousel-autoplay'
import Fade from 'embla-carousel-fade'
import { MapPin, Pause, Play } from 'lucide-react'
import Image from 'next/image'
import { type ReactNode, useState } from 'react'

/** Only the first photo is the LCP image; the others load when needed (next/image `priority` is deprecated). */
const photoLoading = (index: number) =>
  index === 0 ? ({ loading: 'eager', fetchPriority: 'high' } as const) : ({ loading: 'lazy' } as const)

/**
 * The landing hero (spec M1-01 AC-3): HERO_SLIDES cross-fade behind the hero content every 7 seconds, with a location
 * caption, one button per photo and a pause button. The content (children) stays server rendered.
 */
const HeroSlideshow = ({ children }: { children: ReactNode }) => {
  const [api, setApi] = useState<CarouselApi>()
  const [plugins] = useState(() => [
    Fade(),
    Autoplay({ delay: SLIDESHOW_DELAY_MS, playOnInit: false, stopOnInteraction: false, stopOnFocusIn: false }),
  ])
  const { selectedIndex, isPlaying, select, togglePlaying } = useSlideshow(api)
  const current = HERO_SLIDES[selectedIndex] ?? HERO_SLIDES[0]

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true, watchDrag: false }}
      plugins={plugins}
      aria-label="Destination photos"
      className="isolate overflow-hidden bg-inverse text-inverse-foreground"
    >
      <div className="absolute inset-0 -z-20">
        <CarouselContent viewportClassName="h-full" className="ml-0 h-full">
          {HERO_SLIDES.map((slide, index) => (
            <CarouselItem
              key={slide.src}
              aria-label={`${index + 1} of ${HERO_SLIDES.length}`}
              className="relative h-full pl-0"
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                sizes="100vw"
                {...photoLoading(index)}
                className="object-cover"
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-inverse via-inverse/60 to-inverse/35 lg:bg-linear-to-r lg:from-inverse/95 lg:via-inverse/55 lg:to-inverse/10" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-linear-to-t from-inverse/85 to-transparent" />

      <div className="mx-auto grid min-h-152 w-full max-w-page items-end gap-10 px-gutter pt-32 pb-6 lg:min-h-184 lg:grid-cols-end-88">
        {children}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-inverse-foreground/15 pt-2 lg:col-span-2">
          <p className="flex min-h-11 items-center gap-2 text-sm font-semibold text-inverse-foreground/90">
            <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{current?.caption}</span>
          </p>
          <div className="flex items-center">
            {HERO_SLIDES.map((slide, index) => (
              <button
                key={slide.src}
                type="button"
                aria-label={`Show photo ${index + 1}: ${slide.name}`}
                aria-current={index === selectedIndex}
                onClick={() => select(index)}
                className="group/dot grid size-11 cursor-pointer place-items-center"
              >
                <span className="h-1 w-5 rounded-full bg-inverse-foreground/45 transition-all group-hover/dot:bg-inverse-foreground group-aria-current/dot:w-9 group-aria-current/dot:bg-primary" />
              </button>
            ))}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-pressed={!isPlaying}
              aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
              onClick={togglePlaying}
              className="group ml-1"
            >
              <Pause className="group-aria-pressed:hidden" aria-hidden="true" />
              <Play className="hidden group-aria-pressed:block" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </Carousel>
  )
}

export default HeroSlideshow
