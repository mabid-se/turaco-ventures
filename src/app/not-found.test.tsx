import { describe, expect, it, vi } from 'vitest'

import { metadata } from './not-found'

// The page draws the public layout, which loads the quote lists on the server; this test reads the metadata only.
vi.mock('@/app/(public)/layout', () => ({ default: () => null }))

describe('root not-found page (spec M7-04 AC-1, AC-2)', () => {
  it('AC-2 is titled "Page not found" and kept out of search', () => {
    expect(metadata.title).toBe('Page not found | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })
})
