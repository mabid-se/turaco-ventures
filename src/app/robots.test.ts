// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'

import { env } from '@/env'

import robots from './robots'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('robots.txt (spec M1-07 AC-4)', () => {
  it('allows the site and lists the sitemap in production', () => {
    vi.stubEnv('VERCEL_ENV', 'production')

    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/account', '/q/', '/status', '/api/'] },
      sitemap: new URL('/sitemap.xml', env.NEXT_PUBLIC_SITE_URL).toString(),
    })
  })

  it.each([['preview'], ['development'], [undefined]])('disallows everything outside production (%s)', (vercelEnv) => {
    vi.stubEnv('VERCEL_ENV', vercelEnv)

    expect(robots()).toEqual({ rules: { userAgent: '*', disallow: '/' } })
  })
})
