import { describe, expect, it } from 'vitest'

import { formatDuration, isActiveLink, isAllowedImageUrl } from './utils'

describe('isActiveLink', () => {
  it('marks the section for exact and nested paths and nothing on the home page', () => {
    expect(isActiveLink('/trips', '/trips')).toBe(true)
    expect(isActiveLink('/trips/naran-kaghan', '/trips')).toBe(true)
    expect(isActiveLink('/', '/trips')).toBe(false)
  })

  it('does not match a section that only shares a prefix', () => {
    expect(isActiveLink('/tripsearch', '/trips')).toBe(false)
    expect(isActiveLink('/hotels-near-me', '/hotels')).toBe(false)
  })
})

// Spec M1-01 AC-4: the hero card's duration (display text only; nights are days minus one).
describe('formatDuration', () => {
  it('shows days and nights, and a one-day trip as 1 day', () => {
    expect(formatDuration(3)).toBe('3 days, 2 nights')
    expect(formatDuration(2)).toBe('2 days, 1 night')
    expect(formatDuration(1)).toBe('1 day')
  })
})

// Spec M1-01 Decision 2: only photos from IMAGE_HOSTS reach next/image.
describe('isAllowedImageUrl', () => {
  it('accepts https photos on a listed host only', () => {
    expect(isAllowedImageUrl('https://turacoventures.vercel.app/images/web/trip-naran.jpg')).toBe(true)
    expect(isAllowedImageUrl('https://cdn.example.com/naran.jpg')).toBe(false)
    expect(isAllowedImageUrl('http://turacoventures.vercel.app/images/web/trip-naran.jpg')).toBe(false)
  })

  it('rejects null and values that are not URLs', () => {
    expect(isAllowedImageUrl(null)).toBe(false)
    expect(isAllowedImageUrl('not a url')).toBe(false)
  })
})
