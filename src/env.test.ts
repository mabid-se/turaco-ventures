// @vitest-environment node
import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { proxySecretProblem, turnstileKeyProblem } from './env.js'

const MESSAGE =
  'NEXT_PUBLIC_TURNSTILE_SITE_KEY must be the real Turnstile site key in Vercel Production (see docs/reference/deployment.md)'
const REAL_KEY = '0x4AAAAAAAB1cDeFgHiJkLmN'

describe('turnstileKeyProblem (spec M1-06 AC-11)', () => {
  it('rejects a missing key in Vercel Production', () => {
    expect(turnstileKeyProblem({ vercelEnv: 'production', siteKey: undefined })).toBe(MESSAGE)
    expect(turnstileKeyProblem({ vercelEnv: 'production', siteKey: '' })).toBe(MESSAGE)
  })

  it('rejects each Cloudflare test key in Vercel Production', () => {
    for (const siteKey of [
      '1x00000000000000000000AA',
      '2x00000000000000000000AB',
      '3x00000000000000000000FF',
      '1x00000000000000000000BB',
    ]) {
      expect(turnstileKeyProblem({ vercelEnv: 'production', siteKey })).toBe(MESSAGE)
    }
  })

  it('accepts a real key in Vercel Production', () => {
    expect(turnstileKeyProblem({ vercelEnv: 'production', siteKey: REAL_KEY })).toBeNull()
  })

  it('accepts no key or a test key outside Vercel Production', () => {
    expect(turnstileKeyProblem({ vercelEnv: 'preview', siteKey: undefined })).toBeNull()
    expect(turnstileKeyProblem({ vercelEnv: undefined, siteKey: '1x00000000000000000000AA' })).toBeNull()
    expect(turnstileKeyProblem({ vercelEnv: 'development', siteKey: REAL_KEY })).toBeNull()
  })
})

describe('auth lives in the API (spec M2-00 AC-8)', () => {
  it('no longer declares the Better Auth or database variables', () => {
    for (const file of ['src/env.js', '.env.example']) {
      const source = readFileSync(file, 'utf8')
      for (const name of ['BETTER_AUTH_SECRET', 'BETTER_AUTH_URL', 'DATABASE_URL']) {
        expect(source, `${file} declares ${name}`).not.toContain(name)
      }
    }
  })
})

describe('proxySecretProblem (spec M7-11 AC-4, AC-5)', () => {
  const SECRET_MESSAGE =
    'WEB_PROXY_SECRET must be set in Vercel Production, at least 32 characters, the same value as in Render (see docs/reference/deployment.md)'

  it('rejects a missing or short secret in Vercel Production', () => {
    for (const secret of [undefined, '', 'x'.repeat(31)]) {
      expect(proxySecretProblem({ vercelEnv: 'production', secret }), String(secret)).toBe(SECRET_MESSAGE)
    }
  })

  it('accepts a secret of 32 characters or more in Vercel Production', () => {
    expect(proxySecretProblem({ vercelEnv: 'production', secret: 'x'.repeat(32) })).toBeNull()
  })

  it('accepts no secret outside Vercel Production', () => {
    for (const vercelEnv of ['preview', 'development', undefined]) {
      expect(proxySecretProblem({ vercelEnv, secret: undefined }), String(vercelEnv)).toBeNull()
    }
  })

  it('keeps the secret a server variable, never a public one', () => {
    const source = readFileSync('src/env.js', 'utf8')
    const serverPart = source.split('server: {')[1]?.split('client: {')[0] ?? ''

    expect(serverPart).toContain('WEB_PROXY_SECRET')
    expect(source).not.toContain('NEXT_PUBLIC_WEB_PROXY_SECRET')
  })
})

describe('public settings in the browser (spec M7-12 AC-3)', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  const loadConstants = async () => {
    vi.resetModules()
    return import('@/lib/constants')
  }

  it('reads the same values the build checks in src/env.js', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://api.example.com')
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', 'https://public@o1.ingest.sentry.io/2')
    vi.stubEnv('NEXT_PUBLIC_VERCEL_ENV', 'preview')

    const constants = await loadConstants()

    expect(constants.PUBLIC_API_URL).toBe('https://api.example.com')
    expect(constants.PUBLIC_SENTRY_DSN).toBe('https://public@o1.ingest.sentry.io/2')
    expect(constants.PUBLIC_VERCEL_ENV).toBe('preview')
  })

  it('uses the API default of src/env.js and treats empty values as unset', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '')
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', '')

    const constants = await loadConstants()

    expect(readFileSync('src/env.js', 'utf8')).toContain(
      `NEXT_PUBLIC_API_URL: z.string().url().default('${constants.PUBLIC_API_URL}')`,
    )
    expect(constants.PUBLIC_API_URL).toBe('http://localhost:4000')
    expect(constants.PUBLIC_SENTRY_DSN).toBeUndefined()
  })
})
