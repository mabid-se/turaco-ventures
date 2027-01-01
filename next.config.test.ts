import { unstable_getResponseFromNextConfig } from 'next/experimental/testing/server'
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

describe('next.config headers (spec M9-08)', () => {
  const headersOf = async (path: string) => {
    const response = await unstable_getResponseFromNextConfig({ url: `http://localhost:3000${path}`, nextConfig })
    return response.headers
  }

  it('AC-5 refuses older browsers too, which only know X-Frame-Options', async () => {
    for (const path of ['/', '/trips/naran', '/admin/leads', '/login']) {
      expect((await headersOf(path)).get('x-frame-options'), path).toBe('DENY')
    }
  })

  it('AC-1 sends the normal rule where the proxy does not run: a page address with a dot', async () => {
    expect((await headersOf('/trips/a.b')).get('content-security-policy')).toContain("frame-ancestors 'none'")
  })

  it('leaves the rule to the proxy elsewhere, and sends none with the service worker', async () => {
    for (const path of ['/', '/admin/leads', '/admin/leads/a.b', '/q/a.b', '/sw.js', '/_next/static/app.js']) {
      expect((await headersOf(path)).get('content-security-policy'), path).toBeNull()
    }
  })
})
