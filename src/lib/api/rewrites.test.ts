import { describe, expect, it } from 'vitest'

import { apiRewrites } from './rewrites'

describe('apiRewrites (spec M2-00 AC-1)', () => {
  it('rewrites /api/auth and /api/v1 to the API origin', () => {
    expect(apiRewrites('https://turaco-api.onrender.com')).toEqual([
      { source: '/api/auth/:path*', destination: 'https://turaco-api.onrender.com/api/auth/:path*' },
      { source: '/api/v1/:path*', destination: 'https://turaco-api.onrender.com/api/v1/:path*' },
    ])
  })

  it('drops a trailing slash from the API origin', () => {
    expect(apiRewrites('http://localhost:4000/').map((rule) => rule.destination)).toEqual([
      'http://localhost:4000/api/auth/:path*',
      'http://localhost:4000/api/v1/:path*',
    ])
  })

  it('does not rewrite /api/trpc', () => {
    expect(apiRewrites('http://localhost:4000').some((rule) => rule.source.startsWith('/api/trpc'))).toBe(false)
  })
})
