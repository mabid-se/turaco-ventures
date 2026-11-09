import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { HERO_SLIDES } from '@/lib/constants'

import HeroSlideshow from './HeroSlideshow'

// Only the autoplay test fakes time; user-event clicks run on real timers.
afterEach(() => {
  vi.useRealTimers()
})

function showSlideshow() {
  render(
    <HeroSlideshow>
      <h1>The mountains are calling you</h1>
    </HeroSlideshow>,
  )
  return userEvent.setup()
}

function slideButtons() {
  return screen.getAllByRole('button', { name: /^Show photo/ })
}

describe('HeroSlideshow (spec M1-01 AC-3)', () => {
  it('is a carousel region named Destination photos around the hero content', () => {
    showSlideshow()

    const region = screen.getByRole('region', { name: 'Destination photos' })
    expect(region).toHaveAttribute('aria-roledescription', 'carousel')
    expect(region).toContainElement(screen.getByRole('heading', { name: 'The mountains are calling you' }))
  })

  it('renders one slide button per HERO_SLIDES photo and marks the current one', () => {
    showSlideshow()

    expect(slideButtons().map((button) => button.getAttribute('aria-label'))).toEqual([
      'Show photo 1: Hunza Valley',
      'Show photo 2: Saif-ul-Malook Lake',
      'Show photo 3: Fairy Meadows',
      'Show photo 4: forest valley',
    ])
    expect(slideButtons()).toHaveLength(HERO_SLIDES.length)
    expect(screen.getByRole('button', { name: 'Show photo 1: Hunza Valley' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByText('Hunza Valley, Gilgit-Baltistan')).toBeInTheDocument()
  })

  it('jumps to a chosen photo and shows its caption', async () => {
    const user = showSlideshow()

    await user.click(screen.getByRole('button', { name: 'Show photo 3: Fairy Meadows' }))

    expect(screen.getByRole('button', { name: 'Show photo 3: Fairy Meadows' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('button', { name: 'Show photo 1: Hunza Valley' })).toHaveAttribute('aria-current', 'false')
    expect(screen.getByText('Fairy Meadows and Nanga Parbat')).toBeInTheDocument()
  })

  it('moves to the next photo after 7 seconds', async () => {
    vi.useFakeTimers()
    showSlideshow()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(7000)
    })

    expect(screen.getByText('Saif-ul-Malook Lake, Naran')).toBeInTheDocument()
  })

  it('toggles Pause slideshow and Play slideshow with aria-pressed', async () => {
    const user = showSlideshow()

    const pause = screen.getByRole('button', { name: 'Pause slideshow' })
    expect(pause).toHaveAttribute('aria-pressed', 'false')
    await user.click(pause)

    const play = screen.getByRole('button', { name: 'Play slideshow' })
    expect(play).toHaveAttribute('aria-pressed', 'true')
    await user.click(play)
    expect(screen.getByRole('button', { name: 'Pause slideshow' })).toBeInTheDocument()
  })

  it('loads only the first photo eagerly', () => {
    showSlideshow()

    const [first, ...rest] = HERO_SLIDES.map((slide) => screen.getByRole('img', { name: slide.alt }))
    expect(first).toHaveAttribute('loading', 'eager')
    expect(first).toHaveAttribute('fetchpriority', 'high')
    for (const photo of rest) expect(photo).toHaveAttribute('loading', 'lazy')
  })
})
