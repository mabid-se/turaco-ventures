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

export const env = createEnv({
  /**
   * Server-side environment variables. The whole app fails to boot with an
   * invalid set, so a missing variable is caught before a page renders.
   */
  server: {
    BETTER_AUTH_SECRET: z.string().min(32).optional(),
    BETTER_AUTH_URL: z.string().url().default('http://localhost:3000'),
    DATABASE_URL: z.string().min(1).default('file:./db.sqlite'),
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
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
  },

  /**
   * process.env cannot be destructured on the edge or on the client, so the
   * variables are listed one by one.
   */
  runtimeEnv: {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
    DATABASE_URL: process.env.DATABASE_URL,
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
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
