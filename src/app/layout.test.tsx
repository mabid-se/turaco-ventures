import { describe, expect, it, vi } from 'vitest'

import { metadata } from './layout'

// next/font only works inside the Next compiler; the test needs the metadata object, not the fonts.
vi.mock('next/font/google', () => ({
  Barlow: () => ({ variable: 'font-barlow' }),
  Fraunces: () => ({ variable: 'font-fraunces' }),
}))

describe('root metadata', () => {
  it('names the site and points the browser at the brand icon, so /favicon.ico is not requested', () => {
    expect(metadata.title).toBe('Turaco Ventures')
    expect(metadata.icons).toEqual({ icon: '/brand/logo.ico' })
  })
})
