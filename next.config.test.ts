import { describe, expect, it } from 'vitest'

import nextConfig from './next.config'

const DAY = 24 * 60 * 60

describe('next.config images (spec M7-02 AC-10)', () => {
  it('keeps a resized photo for 31 days (Q2 A)', () => {
    expect(nextConfig.images?.minimumCacheTTL).toBe(31 * DAY)
  })

  it('serves resized photos as WebP only (Q3 A)', () => {
    expect(nextConfig.images?.formats).toEqual(['image/webp'])
  })
})
