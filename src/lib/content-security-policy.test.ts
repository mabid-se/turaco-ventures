// @vitest-environment node
import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'

import { contentSecurityPolicy, isStrictPage, THEME_SCRIPT } from './content-security-policy'

/** The rule as a map: `script-src` → its sources. */
const rulesOf = (policy: string) =>
  Object.fromEntries(
    policy.split(';').map((part) => {
      const [name = '', ...sources] = part.trim().split(/\s+/)
      return [name, sources]
    }),
  )

const normal = rulesOf(contentSecurityPolicy())
const strict = rulesOf(contentSecurityPolicy({ nonce: 'abc123' }))
const TURNSTILE = 'https://challenges.cloudflare.com'

describe('isStrictPage (spec M9-08 AC-1)', () => {
  it('is strict on admin, My account, sign-in pages, shared quotations and the 403 page', () => {
    for (const path of [
      '/admin',
      '/admin/leads/TV-2611-58',
      '/account',
      '/account/quotes',
      '/q/3q2Y5x0mWkzv1pQ8',
      '/login',
      '/register',
      '/forgot-password',
      '/reset-password',
      '/verify-email',
      '/accept-invite',
      '/403',
    ]) {
      expect(isStrictPage(path), path).toBe(true)
    }
  })

  it('is normal on every other page', () => {
    for (const path of ['/', '/trips', '/trips/naran', '/contact', '/administrator', '/accounts', '/login/x', '/q']) {
      expect(isStrictPage(path), path).toBe(false)
    }
  })
})

describe('contentSecurityPolicy (spec M9-08)', () => {
  it('AC-2 runs script files only from our site and Turnstile, on both levels', () => {
    expect(normal['script-src']).toEqual(["'self'", TURNSTILE, "'unsafe-inline'"])
    expect(strict['script-src']?.slice(0, 2)).toEqual(["'self'", TURNSTILE])
  })

  it('AC-3 runs a script written into a strict page only with the code of this request or as the theme script', () => {
    const hash = createHash('sha256').update(THEME_SCRIPT).digest('base64')

    expect(strict['script-src']?.slice(2)).toEqual(["'nonce-abc123'", `'sha256-${hash}'`])
  })

  it('AC-5 lets no website show our pages inside its own', () => {
    expect(normal['frame-ancestors']).toEqual(["'none'"])
    expect(strict['frame-ancestors']).toEqual(["'none'"])
  })

  it('AC-6 allows only the listed services, the same on both levels', () => {
    const { 'script-src': normalScripts, ...others } = normal
    const { 'script-src': strictScripts, ...strictOthers } = strict

    expect(normalScripts).not.toEqual(strictScripts)
    expect(strictOthers).toEqual(others)
    expect(others).toEqual({
      'default-src': ["'self'"],
      'style-src': ["'self'", "'unsafe-inline'"],
      'img-src': ["'self'", 'data:', 'blob:', 'https:'],
      'media-src': [
        "'self'",
        'blob:',
        'https://pub-6be738485f634509820c25513f8d5e60.r2.dev',
        'https://pub-d0647a8ee64a474ca573dd4de38d4eaa.r2.dev',
      ],
      'connect-src': ["'self'", 'https://*.r2.cloudflarestorage.com'],
      'frame-src': [TURNSTILE],
      'object-src': ["'none'"],
      'base-uri': ["'self'"],
      'form-action': ["'self'"],
      'frame-ancestors': ["'none'"],
    })
  })

  it('AC-10 adds what the dev server needs only on a developer computer', () => {
    const dev = rulesOf(contentSecurityPolicy({ nonce: 'abc123', isDevelopment: true }))

    expect(dev['script-src']).toContain("'unsafe-eval'")
    expect(dev['connect-src']).toContain('ws:')
    expect(contentSecurityPolicy({ nonce: 'abc123' })).not.toMatch(/unsafe-eval|ws:/)
  })
})

describe('THEME_SCRIPT (spec M9-08 AC-7)', () => {
  const run = (stored: string | null, prefersDark: boolean) => {
    const classes = new Set(['light'])
    const style = { colorScheme: '' }
    const classList = {
      add: (name: string) => classes.add(name),
      remove: (...names: string[]) => names.forEach((name) => classes.delete(name)),
    }
    new Function('document', 'localStorage', 'matchMedia', THEME_SCRIPT)(
      { documentElement: { classList, style } },
      { getItem: (key: string) => (key === 'theme' ? stored : null) },
      () => ({ matches: prefersDark }),
    )
    return { classes: [...classes], colorScheme: style.colorScheme }
  }

  it('opens in the saved mode, whatever the computer prefers', () => {
    expect(run('dark', false)).toEqual({ classes: ['dark'], colorScheme: 'dark' })
    expect(run('light', true)).toEqual({ classes: ['light'], colorScheme: 'light' })
  })

  it('follows the computer without a saved mode or with "system"', () => {
    expect(run(null, true)).toEqual({ classes: ['dark'], colorScheme: 'dark' })
    expect(run('system', false)).toEqual({ classes: ['light'], colorScheme: 'light' })
  })
})
