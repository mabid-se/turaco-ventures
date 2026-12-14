import { createEnv } from '@t3-oss/env-nextjs'
import { z } from 'zod'

// Cloudflare's test site keys: 1x, 2x or 3x followed by zeros (they always pass, fail or challenge).
const TEST_SITE_KEY = /^[123]x0+/i

/**
 * Why a Vercel Production build must stop (spec M1-06 AC-11), or null: the live site needs the real Turnstile site key,
 * never a missing or test one. Local builds, CI and Vercel previews are not checked.
 * @param {{ vercelEnv: string | undefined, siteKey: string | undefined }} build
 * @returns {string | null}
 */
export function turnstileKeyProblem({ vercelEnv, siteKey }) {
  if (vercelEnv !== 'production') return null
  if (siteKey && !TEST_SITE_KEY.test(siteKey)) return null
  return 'NEXT_PUBLIC_TURNSTILE_SITE_KEY must be the real Turnstile site key in Vercel Production (see docs/reference/deployment.md)'
}

/** The shortest `WEB_PROXY_SECRET` the API accepts (API spec M2-12 AC-7); a shorter one is never sent (spec M7-11). */
export const PROXY_SECRET_MIN_LENGTH = 32

/**
 * Why a Vercel Production build must stop (spec M7-11 AC-4, Q1 A), or null: without the secret shared with the API,
 * every visitor would share Render's address again (visits, sign-ins, rate limits, IP blocks).
 * @param {{ vercelEnv: string | undefined, secret: string | undefined }} build
 * @returns {string | null}
 */
export function proxySecretProblem({ vercelEnv, secret }) {
  if (vercelEnv !== 'production') return null
  if (secret && secret.length >= PROXY_SECRET_MIN_LENGTH) return null
  return 'WEB_PROXY_SECRET must be set in Vercel Production, at least 32 characters, the same value as in Render (see docs/reference/deployment.md)'
}

export const env = createEnv({
  /**
   * Server-side environment variables. The whole app fails to boot with an
   * invalid set, so a missing variable is caught before a page renders.
   */
  server: {
    // No auth or database variables: Better Auth and its secret live only in the API (spec M2-00, decision 23).
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    // Shared with the API (spec M7-11): proxy.ts sends it with the visitor's address. Server only, never NEXT_PUBLIC_.
    WEB_PROXY_SECRET: z.string().optional(),
  },

  /**
   * Client-side variables must start with NEXT_PUBLIC_.
   */
  client: {
    NEXT_PUBLIC_API_URL: z.string().url().default('http://localhost:4000'),
    NEXT_PUBLIC_SITE_URL: z.string().url().default('http://localhost:3000'),
    // Cloudflare Turnstile site key (public). Optional: without it the contact form (M1-02 Decision 3) skips the
    // check outside production and is unavailable in a production build; the secret
    // pair TURNSTILE_SECRET_KEY lives only in the API. Spec M0-15.
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1).optional(),
    // Sentry project address (public by design). Optional: without it no error report is sent (spec M7-03 AC-1).
    NEXT_PUBLIC_SENTRY_DSN: z.string().url().optional(),
    // Set by Vercel on every build; tags error reports production or preview (spec M7-03 AC-2).
    NEXT_PUBLIC_VERCEL_ENV: z.enum(['production', 'preview', 'development']).optional(),
  },

  /**
   * process.env cannot be destructured on the edge or on the client, so the
   * variables are listed one by one.
   */
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    WEB_PROXY_SECRET: process.env.WEB_PROXY_SECRET,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
    NEXT_PUBLIC_VERCEL_ENV: process.env.NEXT_PUBLIC_VERCEL_ENV,
  },

  /**
   * Run `build` or `dev` with SKIP_ENV_VALIDATION to skip validation (Docker
   * builds and CI do this when secrets are injected later).
   */
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
})

// next.config imports this file, so a Vercel Production build without the real site key fails here (AC-11).
const turnstileProblem = turnstileKeyProblem({
  vercelEnv: process.env.VERCEL_ENV,
  siteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
})
if (turnstileProblem && !process.env.SKIP_ENV_VALIDATION) throw new Error(turnstileProblem)

// The same for the secret shared with the API (spec M7-11 AC-4).
const proxySecretMissing = proxySecretProblem({
  vercelEnv: process.env.VERCEL_ENV,
  secret: process.env.WEB_PROXY_SECRET,
})
if (proxySecretMissing && !process.env.SKIP_ENV_VALIDATION) throw new Error(proxySecretMissing)
