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
// The profile link lives with the account links (spec M5-01); re-exported for the auth code.
export { PROFILE_PAGE_LINK } from '@/lib/account'
export const LEADS_PAGE_LINK = '/admin/leads'
export const STAFF_PAGE_LINK = '/admin/staff'
export const VENDORS_PAGE_LINK = '/admin/vendors'
export const NEW_VENDOR_PAGE_LINK = '/admin/vendors/new'
export const DESTINATIONS_PAGE_LINK = '/admin/destinations'
export const NEW_DESTINATION_PAGE_LINK = '/admin/destinations/new'
export const TRIPS_PAGE_LINK = '/admin/trips'
export const NEW_TRIP_PAGE_LINK = '/admin/trips/new'
export const HOTELS_PAGE_LINK = '/admin/hotels'
export const NEW_HOTEL_PAGE_LINK = '/admin/hotels/new'
export const TRANSPORT_PAGE_LINK = '/admin/transport'
export const NEW_TRANSPORT_PAGE_LINK = '/admin/transport/new'

/** One lead's page (spec M2-05 AC-8). */
export const leadPageLink = (id: string) => `${LEADS_PAGE_LINK}/${encodeURIComponent(id)}`
/** Add lead and a lead's Edit details (spec M4-02 AC-1, AC-7). */
export const NEW_LEAD_PAGE_LINK = `${LEADS_PAGE_LINK}/new`
export const leadEditLink = (id: string) => `${leadPageLink(id)}/edit`

/** The quotations list (spec M4-11 AC-1), a quotation's page, and the builder for a lead (spec M4-03 AC-1, AC-9). */
export const QUOTATIONS_PAGE_LINK = '/admin/quotations'

/** The staff booking requests list; one request opens in its side sheet with `?id=` (spec M5-06 AC-1, AC-4). */
export const BOOKINGS_PAGE_LINK = '/admin/bookings'

/** The staff reviews list; one review opens in its side sheet with `?id=` (spec M5-08 AC-1, AC-4). */
export const REVIEWS_PAGE_LINK = '/admin/reviews'
/** The trip runs list, "New trip run" and a run's page (spec M6-01 AC-1, AC-4, AC-7). */
export const TRIP_RUNS_PAGE_LINK = '/admin/trip-runs'
export const NEW_TRIP_RUN_PAGE_LINK = `${TRIP_RUNS_PAGE_LINK}/new`
export const tripRunPageLink = (id: string) => `${TRIP_RUNS_PAGE_LINK}/${encodeURIComponent(id)}`
/** A run's "Add expense" (spec M6-03 AC-1). */
export const addExpenseLink = (id: string) => `${tripRunPageLink(id)}/expenses/new`
/** The run's Expenses tab, where one expense's pages go back to (spec M6-04b AC-2). */
export const tripRunExpensesLink = (id: string) => `${tripRunPageLink(id)}?tab=expenses`
/** One expense's read page and its edit page (spec M6-04b Q1 A). */
export const expensePageLink = (runId: string, id: string) =>
  `${tripRunPageLink(runId)}/expenses/${encodeURIComponent(id)}`
export const editExpenseLink = (runId: string, id: string) => `${expensePageLink(runId, id)}/edit`

export const quotationPageLink = (id: string) => `${QUOTATIONS_PAGE_LINK}/${encodeURIComponent(id)}`
export const newQuotationLink = (leadId: string) => `${QUOTATIONS_PAGE_LINK}/new?leadId=${encodeURIComponent(leadId)}`

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: 'Super admin',
  admin: 'Admin',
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

/** Every role but customer: the people who work in `/admin`. */
export type StaffRole = Exclude<Role, 'customer'>

export const isStaff = (role: Role): role is StaffRole => role !== 'customer'

export const FORBIDDEN_PAGE_LINK = '/403'

/** The request header the proxy fills with the page path, so a layout can send a stale session to `/login?next=`. */
export const CURRENT_PATH_HEADER = 'x-turaco-path'

/** The browser cookie that remembers whether the admin rail is pinned open (`open`) or not (spec M2-03 AC-6). */
export const ADMIN_RAIL_COOKIE = 'turaco_admin_rail'

/** The admin areas and the roles that may open them (spec M2-03 Authorization behavior, decision 29). */
/**
 * `vendor-editing` is not a menu item: it gates "Add vendor", Edit and Archive (spec M3-02 AC-12). The two bank areas
 * show and change a vendor's bank accounts and wallets (spec M3-02b AC-10, decision 30). `content` reads destinations,
 * hotels (spec M3-04), transport (spec M3-05) and trips (spec M3-06); `content-editing` adds, edits and archives them
 * (spec M3-03 AC-12; admins too since spec M4-10). `quotations` reads them (spec M4-11 AC-10); `quotation-building`
 * makes and changes drafts, marks the status and duplicates (spec M4-03, M4-11); `quotation-sharing` makes share links
 * (spec M4-04 AC-8). `booking-requests` reads the customers' booking requests; `booking-requests-editing` confirms,
 * cancels and links a quotation (spec M5-06 AC-1, AC-9). `reviews` reads the customers' reviews; `review-moderation`
 * publishes, rejects and features them (spec M5-08 AC-1, AC-8). `trip-runs` reads the trip runs; `trip-run-editing`
 * starts, edits, changes the status of and archives them (spec M6-01 AC-1, AC-11; API M6-01 Q1 A). `trip-run-summary`
 * reads a run's Overview figures; sales gets 403 (spec M6-02 AC-10, API M6-05 AC-9). `expense-adding` adds a run's
 * expenses; admin reads them only and sales has none (spec M6-03 AC-11, API M6-02). `expenses` reads a run's
 * Expenses tab; `expense-books` archives expenses and manages the categories (spec M6-04 AC-10, API M6-02).
 * `payments` reads a run's Payments tab, sales only on runs from its own leads; `payment-books` records, edits and
 * archives payments (spec M6-05 AC-1, AC-4; API M6-03). `reports` reads the trip runs report and its CSV (spec M6-06
 * AC-1; API M6-06 AC-10).
 */
const AREA_ROLES = {
  dashboard: ['super_admin', 'admin', 'sales', 'operations', 'accounts'],
  leads: ['super_admin', 'admin', 'sales'],
  quotations: ['super_admin', 'admin', 'sales', 'operations', 'accounts'],
  'quotation-building': ['super_admin', 'admin', 'sales'],
  'quotation-sharing': ['super_admin', 'admin', 'sales'],
  'booking-requests': ['super_admin', 'admin', 'sales', 'operations', 'accounts'],
  'booking-requests-editing': ['super_admin', 'admin', 'sales', 'operations'],
  reviews: ['super_admin', 'admin', 'sales', 'operations'],
  'review-moderation': ['super_admin', 'admin', 'sales'],
  staff: ['super_admin'],
  content: ['super_admin', 'admin', 'sales', 'operations', 'accounts'],
  'content-editing': ['super_admin', 'admin', 'operations'],
  vendors: ['super_admin', 'admin', 'sales', 'operations', 'accounts'],
  'vendor-editing': ['super_admin', 'operations'],
  'vendor-bank-accounts': ['super_admin', 'operations', 'accounts'],
  'vendor-bank-editing': ['super_admin', 'accounts'],
  'trip-runs': ['super_admin', 'admin', 'sales', 'operations', 'accounts'],
  'trip-run-editing': ['super_admin', 'operations'],
  'trip-run-summary': ['super_admin', 'admin', 'operations', 'accounts'],
  'expense-adding': ['super_admin', 'operations', 'accounts'],
  expenses: ['super_admin', 'admin', 'operations', 'accounts'],
  'expense-books': ['super_admin', 'accounts'],
  payments: ['super_admin', 'admin', 'sales', 'accounts'],
  'payment-books': ['super_admin', 'accounts'],
  reports: ['super_admin', 'admin', 'accounts'],
} satisfies Record<string, readonly Role[]>

export type AdminArea = keyof typeof AREA_ROLES

/** The one place that says which role may open which admin area. The API still decides every request. */
export const canSee = (role: Role, area: AdminArea) => (AREA_ROLES[area] as readonly Role[]).includes(role)

/** Who may assign a lead and filter by assignee (spec M2-05, API M2-10); sales see only their own leads. */
export const canAssignLeads = (role: Role) => role === 'super_admin' || role === 'admin'

export type AdminNavItem = {
  name: string
  link: string
  area: AdminArea
  /** The sidebar group (Home items sit on top, without a heading) and the hint in the command palette. */
  section: 'Home' | 'Sales' | 'Content' | 'Operations' | 'Admin'
}

/** Built admin pages only, never greyed-out items (M2-08 Q7). */
export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { name: 'Dashboard', link: ADMIN_PAGE_LINK, area: 'dashboard', section: 'Home' },
  { name: 'Leads', link: LEADS_PAGE_LINK, area: 'leads', section: 'Sales' },
  { name: 'Quotations', link: QUOTATIONS_PAGE_LINK, area: 'quotations', section: 'Sales' },
  { name: 'Booking requests', link: BOOKINGS_PAGE_LINK, area: 'booking-requests', section: 'Sales' },
  { name: 'Destinations', link: DESTINATIONS_PAGE_LINK, area: 'content', section: 'Content' },
  { name: 'Trips', link: TRIPS_PAGE_LINK, area: 'content', section: 'Content' },
  { name: 'Hotels', link: HOTELS_PAGE_LINK, area: 'content', section: 'Content' },
  { name: 'Transport', link: TRANSPORT_PAGE_LINK, area: 'content', section: 'Content' },
  { name: 'Vendors', link: VENDORS_PAGE_LINK, area: 'vendors', section: 'Content' },
  { name: 'Trip runs', link: TRIP_RUNS_PAGE_LINK, area: 'trip-runs', section: 'Operations' },
  { name: 'Reports', link: '/admin/reports', area: 'reports', section: 'Operations' },
  { name: 'Reviews', link: REVIEWS_PAGE_LINK, area: 'reviews', section: 'Admin' },
  { name: 'Staff', link: STAFF_PAGE_LINK, area: 'staff', section: 'Admin' },
]

export const adminNavFor = (role: Role) => ADMIN_NAV_ITEMS.filter((item) => canSee(role, item.area))

/** Dashboard (`/admin`) is current only on itself; any other item also on its nested pages. */
export const isAdminLinkActive = (pathname: string, link: string) =>
  link === ADMIN_PAGE_LINK ? pathname === link : pathname === link || pathname.startsWith(`${link}/`)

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
