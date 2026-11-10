import { useCallback, useEffect, useState } from 'react'

import type { CarouselApi } from '@/app/_components/ui/carousel'

/** Seven seconds per photo (DESIGN.md "Hero slideshow"). */
export const SLIDESHOW_DELAY_MS = 7000

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

/**
 * Current photo and play state of an Embla carousel with the autoplay plugin (spec M1-01 AC-3). The plugin is created
 * with playOnInit false, so nothing moves before hydration; this hook starts it unless the visitor prefers reduced
 * motion (WCAG 2.2.2).
 */
export function useSlideshow(api: CarouselApi) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    if (!api) return
    const onSelect = () => setSelectedIndex(api.selectedScrollSnap())
    const onPlay = () => setIsPlaying(true)
    const onStop = () => setIsPlaying(false)
    api.on('select', onSelect).on('autoplay:play', onPlay).on('autoplay:stop', onStop)
    onSelect()
    if (!window.matchMedia(REDUCED_MOTION).matches) api.plugins().autoplay?.play()
    return () => {
      api.off('select', onSelect).off('autoplay:play', onPlay).off('autoplay:stop', onStop)
    }
  }, [api])

  const select = useCallback(
    (index: number) => {
      api?.scrollTo(index)
      const autoplay = api?.plugins().autoplay
      if (autoplay?.isPlaying()) autoplay.reset()
    },
    [api],
  )

  const togglePlaying = useCallback(() => {
    const autoplay = api?.plugins().autoplay
    if (!autoplay) return
    if (autoplay.isPlaying()) autoplay.stop()
    else autoplay.play()
  }, [api])

  return { selectedIndex, isPlaying, select, togglePlaying }
}
