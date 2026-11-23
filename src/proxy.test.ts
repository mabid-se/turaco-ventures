// @vitest-environment node
import { getRedirectUrl, unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'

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

  it('matches /admin and /account only', () => {
    const matches = (path: string) => unstable_doesMiddlewareMatch({ config, url: `${ORIGIN}${path}` })

    for (const path of ['/admin', '/admin/leads/42', '/account', '/account/profile']) {
      expect(matches(path), path).toBe(true)
    }
    for (const path of [
      '/',
      '/trips',
      '/login',
      '/api/auth/get-session',
      '/api/v1/me',
      '/_next/static/app.js',
      '/favicon.ico',
      '/administrator',
    ]) {
      expect(matches(path), path).toBe(false)
    }
  })
})
