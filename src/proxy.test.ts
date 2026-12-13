// @vitest-environment node
import { getRedirectUrl, getRewrittenUrl, unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import { NextRequest } from 'next/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { config, proxy } from './proxy'

const ORIGIN = 'http://localhost:3000'

function visit(path: string, cookie?: string) {
  return proxy(new NextRequest(`${ORIGIN}${path}`, { headers: cookie ? { cookie } : {} }))
}

describe('proxy cookie check (spec M2-00 AC-7)', () => {
  it('redirects /admin and /account without a cookie to /login with next', () => {
    for (const path of ['/admin', '/account', '/account/profile']) {
      const response = visit(path)

      expect(response.status).toBe(307)
      expect(getRedirectUrl(response)).toBe(`${ORIGIN}/login?next=${encodeURIComponent(path)}`)
    }
  })

  it('keeps the query in next', () => {
    const redirect = new URL(getRedirectUrl(visit('/admin/leads?status=new')) ?? '')

    expect(redirect.pathname).toBe('/login')
    expect(redirect.searchParams.get('next')).toBe('/admin/leads?status=new')
  })

  it('lets a request with either cookie name through', () => {
    for (const cookie of [
      'better-auth.session_token=abc.signed',
      'theme=dark; __Secure-better-auth.session_token=abc.signed',
    ]) {
      const response = visit('/admin/leads', cookie)

      expect(getRedirectUrl(response)).toBeNull()
      expect(response.headers.get('x-middleware-next')).toBe('1')
    }
  })

  it('passes the page path on to the layouts, so a stale cookie still gets next (spec M2-03 AC-1)', () => {
    const response = visit('/admin/leads?status=new', 'better-auth.session_token=abc.signed')

    expect(response.headers.get('x-middleware-request-x-turaco-path')).toBe('/admin/leads?status=new')
  })

  it('checks the cookie on /admin and /account only, not on /administrator or public pages', () => {
    for (const path of ['/', '/trips', '/administrator', '/login']) {
      const response = visit(path)

      expect(getRedirectUrl(response), path).toBeNull()
      expect(response.headers.get('x-middleware-next'), path).toBe('1')
    }
  })

  it('runs on every page and API call, never on build files or public files (spec M7-04 AC-6)', () => {
    const matches = (path: string) => unstable_doesMiddlewareMatch({ config, url: `${ORIGIN}${path}` })

    for (const path of ['/', '/trips/naran', '/login', '/admin', '/account/profile', '/api/v1/me', '/maintenance']) {
      expect(matches(path), path).toBe(true)
    }
    for (const path of ['/_next/static/app.js', '/_next/image', '/favicon.ico', '/brand/logo.png', '/sw.js']) {
      expect(matches(path), path).toBe(false)
    }
  })
})

describe('proxy maintenance (spec M7-04 AC-6 to AC-8)', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('AC-6, AC-7 shows /maintenance for every page, staff included, with 503 and a one-hour Retry-After', () => {
    vi.stubEnv('MAINTENANCE_MODE', 'on')

    for (const path of ['/', '/trips/naran', '/login', '/admin/leads', '/account', '/api/v1/me']) {
      const response = visit(path, 'better-auth.session_token=abc.signed')

      expect(response.status, path).toBe(503)
      expect(response.headers.get('retry-after'), path).toBe('3600')
      expect(getRewrittenUrl(response), path).toBe(`${ORIGIN}/maintenance`)
    }
  })

  it('AC-8 changes nothing when the setting is off or not set', () => {
    for (const value of ['off', undefined]) {
      vi.stubEnv('MAINTENANCE_MODE', value)

      expect(getRewrittenUrl(visit('/')), String(value)).toBeNull()
      expect(visit('/').headers.get('x-middleware-next')).toBe('1')
      expect(getRedirectUrl(visit('/admin'))).toBe(`${ORIGIN}/login?next=%2Fadmin`)
    }
  })
})
