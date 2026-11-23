import type { Metadata } from 'next'
import { z } from 'zod'

import { ApiError, FALLBACK_MESSAGE } from '@/lib/api/errors'
import type { components } from '@/lib/api/generated/schema'
import { SITE_NAME } from '@/lib/constants'

/** The signed-in user's role, from the generated `GET /me` type. */
export type Role = components['schemas']['MeResponseDto']['role']

export const LOGIN_PAGE_LINK = '/login'
export const REGISTER_PAGE_LINK = '/register'
export const FORGOT_PASSWORD_PAGE_LINK = '/forgot-password'
export const RESET_PASSWORD_PAGE_LINK = '/reset-password'
export const VERIFY_EMAIL_PAGE_LINK = '/verify-email'
export const ACCEPT_INVITE_PAGE_LINK = '/accept-invite'
export const ADMIN_PAGE_LINK = '/admin'
export const PROFILE_PAGE_LINK = '/account/profile'

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: 'Super admin',
  sales: 'Sales',
  operations: 'Operations',
  accounts: 'Accounts',
  customer: 'Customer',
}

/** A `next` page only when it is a path on this site: one leading slash, no `//` and no backslash (spec M2-01). */
export function safeNextPath(next?: string | null): string | null {
  if (!next?.startsWith('/') || next.startsWith('//') || next.includes('\\')) return null
  return next
}

/** `path?next=...` when `next` is safe, otherwise `path` alone. */
export function withNext(path: string, next?: string | null): string {
  const safe = safeNextPath(next)
  return safe ? `${path}?next=${encodeURIComponent(safe)}` : path
}

export const isStaff = (role: Role) => role !== 'customer'

const AUTH_PAGES = [
  LOGIN_PAGE_LINK,
  REGISTER_PAGE_LINK,
  FORGOT_PASSWORD_PAGE_LINK,
  RESET_PASSWORD_PAGE_LINK,
  VERIFY_EMAIL_PAGE_LINK,
  ACCEPT_INVITE_PAGE_LINK,
]

/** A safe `next` that is not an auth page, so a signed-in person is never sent back to one (spec M2-01c AC-2). */
const landingNext = (next: string | null) => {
  const safe = safeNextPath(next)
  return safe && !AUTH_PAGES.includes(safe.split(/[?#]/)[0] ?? '') ? safe : null
}

/** Where sign-in leads (M2-08 Q6, M2-01 Q3): a safe `next` first, then `/admin` for staff and home for customers. */
export const landingPath = (role: Role, next: string | null) =>
  landingNext(next) ?? (isStaff(role) ? ADMIN_PAGE_LINK : '/')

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

const betterAuthError = z.object({ status: z.number(), code: z.string().optional(), message: z.string().optional() })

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
  const parsed = betterAuthError.safeParse(error)
  if (!parsed.success) return 'unknown'
  const { status, code, message } = parsed.data
  if (code && BY_CODE[code]) return BY_CODE[code]
  if (status === 429) return 'rate-limited'
  if (status === 403 && message?.toLowerCase().includes('deactivated')) return 'deactivated'
  if (status >= 500 && !code && !message) return 'unreachable'
  return 'unknown'
}

// The email from sign-up or an invite, kept in this browser only so the next page can show it (spec M2-01 Q1).
const REMEMBERED_EMAIL_KEY = 'turaco.auth.email'

export const rememberEmail = (email: string) => sessionStorage.setItem(REMEMBERED_EMAIL_KEY, email)
export const readRememberedEmail = () => sessionStorage.getItem(REMEMBERED_EMAIL_KEY)
export const forgetRememberedEmail = () => sessionStorage.removeItem(REMEMBERED_EMAIL_KEY)

/** Field rules shared by the auth forms; texts from the approved mockups (spec M2-01 Error behavior). */
export const emailRule = (message = 'Enter a valid email, for example name@example.com') =>
  z.string().trim().pipe(z.email(message))
export const newPasswordRule = (message = 'Use at least 8 characters') =>
  z.string().min(8, message).max(128, 'Use at most 128 characters')
export const nameRule = z.string().trim().min(1, 'Enter your name').max(100, 'Use at most 100 characters')

/** An auth page's metadata (spec M2-01 AC-1): "<title> | Turaco Ventures", kept out of search. */
export const authPageMetadata = (title: string) =>
  ({ title: `${title} | ${SITE_NAME}`, robots: { index: false, follow: false } }) satisfies Metadata

/** One search parameter as a string (Next.js gives a string, an array or nothing). */
export const searchParam = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? null

export type AuthPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }
