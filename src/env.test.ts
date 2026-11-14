// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { turnstileKeyProblem } from './env.js'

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
