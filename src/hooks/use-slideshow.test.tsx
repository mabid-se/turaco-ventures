import { act, render, renderHook } from '@testing-library/react'
import Autoplay from 'embla-carousel-autoplay'
import Fade from 'embla-carousel-fade'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Carousel, type CarouselApi, CarouselContent, CarouselItem } from '@/app/_components/ui/carousel'

import { SLIDESHOW_DELAY_MS, useSlideshow } from './use-slideshow'

// A real Embla carousel with four slides; only time is faked.
function startCarousel(): NonNullable<CarouselApi> {
  let api: CarouselApi
  render(
    <Carousel
      opts={{ loop: true }}
      plugins={[Fade(), Autoplay({ delay: SLIDESHOW_DELAY_MS, playOnInit: false })]}
      setApi={(next) => {
        api = next
      }}
    >
      <CarouselContent>
        {[1, 2, 3, 4].map((slide) => (
          <CarouselItem key={slide}>{`Slide ${slide}`}</CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>,
  )
  if (!api) throw new Error('The carousel did not start')
  return api
}

async function wait(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('useSlideshow (spec M1-01 AC-3)', () => {
  it('plays every 7 seconds and wraps after the last slide', async () => {
    const carousel = startCarousel()
    const { result } = renderHook(() => useSlideshow(carousel))

    expect(result.current.isPlaying).toBe(true)
    expect(result.current.selectedIndex).toBe(0)
    await wait(SLIDESHOW_DELAY_MS)
    expect(result.current.selectedIndex).toBe(1)
    await wait(SLIDESHOW_DELAY_MS * 3)
    expect(result.current.selectedIndex).toBe(0)
  })

  it('jumps to a chosen slide', () => {
    const carousel = startCarousel()
    const { result } = renderHook(() => useSlideshow(carousel))

    act(() => result.current.select(2))

    expect(result.current.selectedIndex).toBe(2)
  })

  it('stops while paused and plays again', async () => {
    const carousel = startCarousel()
    const { result } = renderHook(() => useSlideshow(carousel))

    act(() => result.current.togglePlaying())
    expect(result.current.isPlaying).toBe(false)
    await wait(SLIDESHOW_DELAY_MS * 2)
    expect(result.current.selectedIndex).toBe(0)

    act(() => result.current.togglePlaying())
    expect(result.current.isPlaying).toBe(true)
  })

  it('starts paused with reduced motion', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
    }))
    const carousel = startCarousel()
    const { result } = renderHook(() => useSlideshow(carousel))

    expect(result.current.isPlaying).toBe(false)
    await wait(SLIDESHOW_DELAY_MS * 2)
    expect(result.current.selectedIndex).toBe(0)
  })
})
