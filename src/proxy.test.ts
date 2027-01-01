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

  it('brings a signed-out person back to a readable address after sign-in (spec M9-02 AC-8)', () => {
    for (const path of [
      '/admin/leads/TV-2611-58',
      '/admin/trip-runs/TR-2026-0004/expenses/EX-2026-0009',
      '/account/quotes/QT-2026-0031',
    ]) {
      const redirect = new URL(getRedirectUrl(visit(path)) ?? '')
      expect(redirect.searchParams.get('next')).toBe(path)
      expect(unstable_doesMiddlewareMatch({ config, url: `${ORIGIN}${path}` })).toBe(true)
    }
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

describe('proxy client address for the API (spec M7-11)', () => {
  const SECRET = 'a-long-random-secret-of-forty-characters'
  const VISITOR = '203.0.113.7'

  let sent: NextRequest

  function apiCall(path: string, headers: Record<string, string>) {
    sent = new NextRequest(`${ORIGIN}${path}`, { headers })
    return proxy(sent)
  }
  /**
   * What the request carries on to the rewrite. Without an override list the visitor's headers go on as sent; with
   * one, Next.js keeps only the listed headers, with the values proxy.ts set.
   */
  function passedOn(response: Response, name: string) {
    const overridden = response.headers.get('x-middleware-override-headers')
    if (overridden === null) return sent.headers.get(name)
    if (!overridden.split(',').includes(name)) return null
    return response.headers.get(`x-middleware-request-${name}`)
  }

  afterEach(() => vi.unstubAllEnvs())

  it('AC-1 sends the visitor address and the secret on /api/auth and /api/v1', () => {
    vi.stubEnv('WEB_PROXY_SECRET', SECRET)

    for (const path of ['/api/auth/sign-in/email', '/api/v1/public/visits', '/api/v1/me']) {
      const response = apiCall(path, { 'x-real-ip': VISITOR })

      expect(passedOn(response, 'x-turaco-client-ip'), path).toBe(VISITOR)
      expect(passedOn(response, 'x-turaco-proxy-secret'), path).toBe(SECRET)
    }
  })

  it('AC-1 falls back to the first x-forwarded-for entry when x-real-ip is missing', () => {
    vi.stubEnv('WEB_PROXY_SECRET', SECRET)

    const response = apiCall('/api/v1/me', { 'x-forwarded-for': `${VISITOR}, 10.0.0.1` })

    expect(passedOn(response, 'x-turaco-client-ip')).toBe(VISITOR)
  })

  it('AC-2 replaces an address and a secret the visitor sent', () => {
    vi.stubEnv('WEB_PROXY_SECRET', SECRET)

    const response = apiCall('/api/v1/me', {
      'x-real-ip': VISITOR,
      'x-turaco-client-ip': '1.2.3.4',
      'x-turaco-proxy-secret': 'a-guess',
    })

    expect(passedOn(response, 'x-turaco-client-ip')).toBe(VISITOR)
    expect(passedOn(response, 'x-turaco-proxy-secret')).toBe(SECRET)
  })

  it('AC-3 sends neither header when no visitor address is known, and drops the visitor ones', () => {
    vi.stubEnv('WEB_PROXY_SECRET', SECRET)

    const response = apiCall('/api/v1/me', { 'x-turaco-client-ip': '1.2.3.4', 'x-turaco-proxy-secret': 'a-guess' })

    expect(passedOn(response, 'x-turaco-client-ip')).toBeNull()
    expect(passedOn(response, 'x-turaco-proxy-secret')).toBeNull()
    expect(response.headers.get('x-middleware-override-headers')).not.toBeNull()
  })

  it('AC-4 sends neither header without a secret of 32 characters or more', () => {
    for (const secret of [undefined, '', 'too-short-secret']) {
      vi.stubEnv('WEB_PROXY_SECRET', secret)

      const response = apiCall('/api/v1/me', { 'x-real-ip': VISITOR, 'x-turaco-client-ip': '1.2.3.4' })

      expect(passedOn(response, 'x-turaco-client-ip'), String(secret)).toBeNull()
      expect(passedOn(response, 'x-turaco-proxy-secret'), String(secret)).toBeNull()
    }
  })

  it('AC-5 puts the secret only on the request to the API, never on the answer to the browser', () => {
    vi.stubEnv('WEB_PROXY_SECRET', SECRET)

    const response = apiCall('/api/v1/me', { 'x-real-ip': VISITOR })
    const toBrowser = [...response.headers].filter(([name]) => !name.startsWith('x-middleware-'))

    expect(toBrowser.some(([, value]) => value.includes(SECRET))).toBe(false)
  })

  it('AC-6 leaves pages as they were', () => {
    vi.stubEnv('WEB_PROXY_SECRET', SECRET)

    const response = apiCall('/trips', { 'x-real-ip': VISITOR })

    expect(response.headers.get('x-middleware-override-headers')).toBeNull()
    expect(response.headers.get('x-middleware-next')).toBe('1')
  })
})

describe('proxy region for the privacy choice (spec M7-10 AC-1)', () => {
  const page = (path: string, headers: Record<string, string>) =>
    proxy(new NextRequest(`${ORIGIN}${path}`, { headers }))
  const regionCookie = (response: Response) =>
    response.headers.getSetCookie().find((cookie) => cookie.startsWith('turaco_region='))

  it('marks a visitor from the EU, the EEA, the UK or Switzerland, on any page', () => {
    for (const country of ['DE', 'FR', 'IE', 'NO', 'IS', 'LI', 'GB', 'CH']) {
      const cookie = regionCookie(page('/trips', { 'x-vercel-ip-country': country }))

      expect(cookie, country).toMatch(/^turaco_region=1; Path=\//)
      expect(cookie, country).not.toMatch(/HttpOnly/i)
    }
    expect(
      regionCookie(page('/account', { 'x-vercel-ip-country': 'DE', cookie: 'better-auth.session_token=a' })),
    ).toMatch(/^turaco_region=1/)
  })

  it('marks nobody else, and clears an old mark (a visitor back home)', () => {
    expect(regionCookie(page('/trips', { 'x-vercel-ip-country': 'PK' }))).toBeUndefined()
    expect(regionCookie(page('/trips', {}))).toBeUndefined()
    expect(regionCookie(page('/trips', { 'x-vercel-ip-country': 'PK', cookie: 'turaco_region=1' }))).toMatch(
      /^turaco_region=;.*(Max-Age=0|Expires=Thu, 01 Jan 1970)/,
    )
  })

  it('sends no new mark when the browser has it, and none on API calls', () => {
    expect(regionCookie(page('/trips', { 'x-vercel-ip-country': 'DE', cookie: 'turaco_region=1' }))).toBeUndefined()
    expect(regionCookie(page('/api/v1/me', { 'x-vercel-ip-country': 'DE' }))).toBeUndefined()
  })
})

describe('proxy script rule (spec M9-08)', () => {
  const COOKIE = 'better-auth.session_token=abc.signed'
  const RULE = 'content-security-policy'
  const nonceOf = (policy: string | null) => policy?.match(/'nonce-([^']+)'/)?.[1]

  afterEach(() => vi.unstubAllEnvs())

  it('AC-1 sends the normal rule on public pages, and leaves the request alone so they stay cached (AC-8)', () => {
    for (const path of ['/', '/trips/naran', '/contact', '/status']) {
      const response = visit(path)

      expect(response.headers.get(RULE), path).toMatch(/script-src [^;]*'unsafe-inline'/)
      expect(nonceOf(response.headers.get(RULE)), path).toBeUndefined()
      expect(response.headers.get('x-middleware-override-headers'), path).toBeNull()
    }
  })

  it('AC-1, AC-3 sends the strict rule with a new code each time, and hands it to Next for our own scripts', () => {
    const codes = ['/admin/leads', '/account', '/login', '/q/3q2Y5x0mWkzv1pQ8', '/403'].map((path) => {
      const response = visit(path, COOKIE)
      const policy = response.headers.get(RULE)

      expect(nonceOf(policy), path).toMatch(/^[\w+/=-]{20,}$/)
      expect(response.headers.get(`x-middleware-request-${RULE}`), path).toBe(policy)
      return nonceOf(policy)
    })

    expect(new Set(codes).size).toBe(codes.length)
  })

  it('AC-1 sends the normal rule with the maintenance page', () => {
    vi.stubEnv('MAINTENANCE_MODE', 'on')

    expect(visit('/admin').headers.get(RULE)).toContain("frame-ancestors 'none'")
  })

  it('AC-1 also runs on strict addresses with a dot', () => {
    for (const path of ['/admin/leads/a.b', '/account/quotes/a.b', '/q/a.b']) {
      expect(unstable_doesMiddlewareMatch({ config, url: `${ORIGIN}${path}` }), path).toBe(true)
    }
  })

  it('sends no rule on API calls', () => {
    expect(visit('/api/v1/me').headers.get(RULE)).toBeNull()
  })
})
