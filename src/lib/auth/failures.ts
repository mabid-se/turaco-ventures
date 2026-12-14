import { ApiError, FALLBACK_MESSAGE } from '@/lib/api/errors'

// What went wrong in a sign-in, sign-up or reset, for the auth pages' messages (spec M2-01, M2-02 Error behavior).

export type AuthFailure =
  | 'invalid-credentials'
  | 'unverified'
  | 'deactivated'
  | 'rate-limited'
  | 'invalid-token'
  | 'duplicate'
  | 'not-found'
  | 'invalid-fields'
  | 'unreachable'
  | 'social-cancelled'
  | 'account-not-linked'
  | 'no-email'
  | 'social-expired'
  | 'provider-unavailable'
  | 'unknown'

const BY_CODE: Record<string, AuthFailure> = {
  INVALID_EMAIL_OR_PASSWORD: 'invalid-credentials',
  EMAIL_NOT_VERIFIED: 'unverified',
  INVALID_TOKEN: 'invalid-token',
  USER_ALREADY_EXISTS: 'duplicate',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'duplicate',
  PROVIDER_NOT_FOUND: 'provider-unavailable',
}

/** Google and Facebook, the API's social sign-in providers (spec M2-02). */
export type SocialProvider = 'google' | 'facebook'

const BY_SOCIAL_CODE: Record<string, AuthFailure> = {
  access_denied: 'social-cancelled',
  account_not_linked: 'account-not-linked',
  email_not_found: 'no-email',
  state_mismatch: 'social-expired',
  please_restart_the_process: 'social-expired',
}

/**
 * What went wrong, for the `error` code Better Auth adds to `/login` after Google or Facebook (spec M2-02 AC-5). Any
 * code naming "deactivated" is the deactivated account, whatever the API calls it.
 */
export function socialFailureOf(code: string | null): AuthFailure | null {
  if (!code) return null
  if (code.toLowerCase().includes('deactivated')) return 'deactivated'
  return BY_SOCIAL_CODE[code] ?? 'unknown'
}

type BetterAuthError = { status: number; code?: string; message?: string }

const isOptionalText = (value: unknown): value is string | undefined => value === undefined || typeof value === 'string'

/** A Better Auth `error` object, or null; read without zod, which `@/lib/auth` would bring to every page (spec M7-12). */
function readBetterAuthError(error: unknown): BetterAuthError | null {
  if (typeof error !== 'object' || error === null) return null
  const { status, code, message } = error as Record<string, unknown>
  if (typeof status !== 'number' || !isOptionalText(code) || !isOptionalText(message)) return null
  return { status, code, message }
}

/**
 * What went wrong, for a Better Auth `error`, an `ApiError` from the generated client or a thrown fetch error (spec
 * M2-01 Error behavior). No answer, or a 5xx without an error body (the rewrite's bare 500), is "unreachable".
 */
export function failureOf(error: unknown): AuthFailure {
  if (error instanceof ApiError) {
    if (error.kind === 'network' || (error.status >= 500 && error.message === FALLBACK_MESSAGE)) return 'unreachable'
    if (error.status === 429) return 'rate-limited'
    if (error.status === 404) return 'not-found'
    if (error.status === 400 && Object.keys(error.fieldErrors).length > 0) return 'invalid-fields'
    return 'unknown'
  }
  if (error instanceof TypeError) return 'unreachable'
  const parsed = readBetterAuthError(error)
  if (!parsed) return 'unknown'
  const { status, code, message } = parsed
  if (code && BY_CODE[code]) return BY_CODE[code]
  if (status === 429) return 'rate-limited'
  if (status === 403 && message?.toLowerCase().includes('deactivated')) return 'deactivated'
  if (status >= 500 && !code && !message) return 'unreachable'
  return 'unknown'
}
