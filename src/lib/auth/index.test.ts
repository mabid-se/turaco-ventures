import { afterEach, describe, expect, it } from 'vitest'

import { ApiError, toNetworkError } from '@/lib/api'
import {
  type AdminArea,
  type Role,
  adminNavFor,
  canAssignLeads,
  canSee,
  failureOf,
  forgetRememberedEmail,
  isAdminLinkActive,
  isStaff,
  landingPath,
  leadEditLink,
  leadPageLink,
  newQuotationLink,
  quotationPageLink,
  tripCostsLink,
  readRememberedEmail,
  rememberEmail,
  ROLE_LABELS,
  safeNextPath,
  socialFailureOf,
  addExpenseLink,
  editExpenseLink,
  expensePageLink,
  tripRunPageLink,
  withNext,
} from '.'

const STAFF_ROLE_LIST = ['super_admin', 'admin', 'sales', 'operations', 'accounts', 'customer'] as const

const RUN = { number: 'TR-2026-0004' }
const EXPENSE = { number: 'EX-2026-0009', tripRun: RUN }

afterEach(() => sessionStorage.clear())

describe('safeNextPath (spec M2-01 AC-2)', () => {
  it('keeps a path on this site, with its query', () => {
    expect(safeNextPath('/admin/leads?status=new')).toBe('/admin/leads?status=new')
  })

  it('drops absolute, protocol-relative and backslash paths', () => {
    expect(safeNextPath('https://evil.example')).toBeNull()
    expect(safeNextPath('//evil.example')).toBeNull()
    expect(safeNextPath('/\\evil.example')).toBeNull()
    expect(safeNextPath('admin')).toBeNull()
    expect(safeNextPath('')).toBeNull()
    expect(safeNextPath(undefined)).toBeNull()
  })

  it('adds a safe next to a link and leaves an unsafe one out', () => {
    expect(withNext('/login', '/admin/leads')).toBe('/login?next=%2Fadmin%2Fleads')
    expect(withNext('/login', '//evil.example')).toBe('/login')
  })
})

describe('landingPath (spec M2-01 AC-2, Q3)', () => {
  it('sends staff to /admin and customers to the home page', () => {
    expect(landingPath('sales', null)).toBe('/admin')
    expect(landingPath('super_admin', null)).toBe('/admin')
    expect(landingPath('customer', null)).toBe('/')
  })

  it('prefers a safe next for every role', () => {
    expect(landingPath('customer', '/trips/hunza')).toBe('/trips/hunza')
    expect(landingPath('sales', 'https://evil.example')).toBe('/admin')
  })

  it('ignores an auth page as next, so a signed-in person never loops (spec M2-01c AC-2)', () => {
    expect(landingPath('customer', '/login?next=%2Ftrips')).toBe('/')
    expect(landingPath('sales', '/register')).toBe('/admin')
    expect(landingPath('sales', '/accept-invite?token=abc')).toBe('/admin')
    expect(landingPath('customer', '/verify-email#done')).toBe('/')
    expect(landingPath('customer', '/login-help')).toBe('/login-help')
  })

  it('counts every role but customer as staff', () => {
    expect(isStaff('operations')).toBe(true)
    expect(isStaff('customer')).toBe(false)
  })
})

describe('failureOf (spec M2-01 AC-3, Error behavior)', () => {
  it('maps Better Auth codes and statuses', () => {
    expect(failureOf({ status: 401, code: 'INVALID_EMAIL_OR_PASSWORD' })).toBe('invalid-credentials')
    expect(failureOf({ status: 403, code: 'EMAIL_NOT_VERIFIED' })).toBe('unverified')
    expect(failureOf({ status: 403, message: 'Account is deactivated' })).toBe('deactivated')
    expect(failureOf({ status: 429 })).toBe('rate-limited')
    expect(failureOf({ status: 400, code: 'INVALID_TOKEN' })).toBe('invalid-token')
    expect(failureOf({ status: 422, code: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL' })).toBe('duplicate')
  })

  it('treats no answer and a bare 500 as the server being unreachable', () => {
    expect(failureOf(new TypeError('fetch failed'))).toBe('unreachable')
    expect(failureOf({ status: 500, statusText: 'Internal Server Error' })).toBe('unreachable')
    expect(failureOf(toNetworkError())).toBe('unreachable')
    expect(
      failureOf(new ApiError({ kind: 'http', status: 502, message: 'Something went wrong. Please try again.' })),
    ).toBe('unreachable')
  })

  it('maps API errors from the generated client', () => {
    expect(failureOf(new ApiError({ kind: 'http', status: 429, message: 'Too many requests' }))).toBe('rate-limited')
    expect(failureOf(new ApiError({ kind: 'http', status: 404, message: 'This invite link is not valid' }))).toBe(
      'not-found',
    )
  })

  it('marks a 400 with field errors, so the form shows them under the fields', () => {
    const error = new ApiError({
      kind: 'http',
      status: 400,
      message: 'Invalid',
      fieldErrors: { name: 'Enter your name' },
    })
    expect(failureOf(error)).toBe('invalid-fields')
  })

  it('falls back to unknown for anything else', () => {
    expect(failureOf({ status: 500, code: 'FAILED_TO_CREATE_SESSION' })).toBe('unknown')
    expect(failureOf('boom')).toBe('unknown')
  })
})

describe('remembered email (spec M2-01 Q1)', () => {
  it('keeps the email in this browser until it is forgotten', () => {
    expect(readRememberedEmail()).toBeNull()
    rememberEmail('amna@example.com')
    expect(readRememberedEmail()).toBe('amna@example.com')
    forgetRememberedEmail()
    expect(readRememberedEmail()).toBeNull()
  })

  it('never puts the email anywhere but sessionStorage', () => {
    rememberEmail('amna@example.com')
    expect(localStorage.length).toBe(0)
    expect(document.cookie).not.toContain('amna')
  })
})

describe('socialFailureOf (spec M2-02 AC-5, Error behavior)', () => {
  it('maps the error code Better Auth adds to the login page after Google or Facebook', () => {
    expect(socialFailureOf('access_denied')).toBe('social-cancelled')
    expect(socialFailureOf('account_not_linked')).toBe('account-not-linked')
    expect(socialFailureOf('email_not_found')).toBe('no-email')
    expect(socialFailureOf('state_mismatch')).toBe('social-expired')
    expect(socialFailureOf('please_restart_the_process')).toBe('social-expired')
    expect(socialFailureOf('ACCOUNT_DEACTIVATED')).toBe('deactivated')
    expect(socialFailureOf('unable_to_create_user')).toBe('unknown')
  })

  it('is nothing when the page has no error', () => {
    expect(socialFailureOf(null)).toBeNull()
    expect(socialFailureOf('')).toBeNull()
  })

  it('reads a provider that is not set up on the API from its start answer', () => {
    expect(failureOf({ status: 404, code: 'PROVIDER_NOT_FOUND' })).toBe('provider-unavailable')
  })
})

describe('role areas and the admin menu (spec M2-03 AC-4, AC-7, AC-10)', () => {
  it('labels the admin role "Admin"', () => {
    expect(ROLE_LABELS.admin).toBe('Admin')
  })

  it('opens each area only to the roles in the Authorization table', () => {
    const rolesFor = (area: AdminArea) =>
      (['super_admin', 'admin', 'sales', 'operations', 'accounts', 'customer'] as const).filter((role) =>
        canSee(role, area),
      )

    expect(rolesFor('dashboard')).toEqual(['super_admin', 'admin', 'sales', 'operations', 'accounts'])
    expect(rolesFor('leads')).toEqual(['super_admin', 'admin', 'sales'])
    expect(rolesFor('staff')).toEqual(['super_admin'])
  })

  it('lets every staff role read vendors and only the super admin and operations change them (spec M3-02 AC-12)', () => {
    const rolesFor = (area: AdminArea) =>
      (['super_admin', 'admin', 'sales', 'operations', 'accounts', 'customer'] as const).filter((role) =>
        canSee(role, area),
      )

    expect(rolesFor('vendors')).toEqual(['super_admin', 'admin', 'sales', 'operations', 'accounts'])
    expect(rolesFor('vendor-editing')).toEqual(['super_admin', 'operations'])
  })

  it('shows bank accounts to the super admin, operations and accounts, and lets the super admin and accounts change them (spec M3-02b AC-10)', () => {
    const rolesFor = (area: AdminArea) =>
      (['super_admin', 'admin', 'sales', 'operations', 'accounts', 'customer'] as const).filter((role) =>
        canSee(role, area),
      )

    expect(rolesFor('vendor-bank-accounts')).toEqual(['super_admin', 'operations', 'accounts'])
    expect(rolesFor('vendor-bank-editing')).toEqual(['super_admin', 'accounts'])
  })

  it('lets every staff role read content, and the super admin, admins and operations change it (spec M3-03 AC-12, M4-10 AC-1)', () => {
    const rolesFor = (area: AdminArea) => STAFF_ROLE_LIST.filter((role) => canSee(role, area))

    expect(rolesFor('content')).toEqual(['super_admin', 'admin', 'sales', 'operations', 'accounts'])
    expect(rolesFor('content-editing')).toEqual(['super_admin', 'admin', 'operations'])
    expect(rolesFor('vendor-editing')).toEqual(['super_admin', 'operations'])
    expect(canSee('customer', 'content')).toBe(false)
  })

  it('shows what a trip costs to the super admin only (spec M9-01 AC-10)', () => {
    expect(STAFF_ROLE_LIST.filter((role) => canSee(role, 'trip-costs'))).toEqual(['super_admin'])
    expect(canSee('customer', 'trip-costs')).toBe(false)
    expect(tripCostsLink('naran-kaghan')).toBe('/admin/trips/naran-kaghan/costs')
  })

  it('lets every staff role read quotations, and the super admin, admins and sales build and share them (spec M4-03, M4-11 AC-10, M4-04 AC-8)', () => {
    const rolesFor = (area: AdminArea) => STAFF_ROLE_LIST.filter((role) => canSee(role, area))

    expect(rolesFor('quotations')).toEqual(['super_admin', 'admin', 'sales', 'operations', 'accounts'])
    expect(rolesFor('quotation-building')).toEqual(['super_admin', 'admin', 'sales'])
    expect(rolesFor('quotation-sharing')).toEqual(['super_admin', 'admin', 'sales'])
    expect(canSee('customer', 'quotations')).toBe(false)
  })

  it('lets every staff role read booking requests, and all but accounts change them (spec M5-06 AC-1, AC-9)', () => {
    const rolesFor = (area: AdminArea) => STAFF_ROLE_LIST.filter((role) => canSee(role, area))

    expect(rolesFor('booking-requests')).toEqual(['super_admin', 'admin', 'sales', 'operations', 'accounts'])
    expect(rolesFor('booking-requests-editing')).toEqual(['super_admin', 'admin', 'sales', 'operations'])
    expect(canSee('customer', 'booking-requests')).toBe(false)
  })

  it('lets all but accounts read reviews, and the super admin, admins and sales moderate them (spec M5-08 AC-1, AC-8)', () => {
    const rolesFor = (area: AdminArea) => STAFF_ROLE_LIST.filter((role) => canSee(role, area))

    expect(rolesFor('reviews')).toEqual(['super_admin', 'admin', 'sales', 'operations'])
    expect(rolesFor('review-moderation')).toEqual(['super_admin', 'admin', 'sales'])
    expect(canSee('customer', 'reviews')).toBe(false)
  })

  it('lets every staff role read trip runs, and only the super admin and operations change them (spec M6-01 AC-1, AC-11)', () => {
    const rolesFor = (area: AdminArea) => STAFF_ROLE_LIST.filter((role) => canSee(role, area))

    expect(rolesFor('trip-runs')).toEqual(['super_admin', 'admin', 'sales', 'operations', 'accounts'])
    expect(rolesFor('trip-run-editing')).toEqual(['super_admin', 'operations'])
    expect(tripRunPageLink(RUN)).toBe('/admin/trip-runs/TR-2026-0004')
  })

  it('lets all but sales read a trip run summary (spec M6-02 Authorization behavior, API M6-05 AC-9)', () => {
    const rolesFor = (area: AdminArea) => STAFF_ROLE_LIST.filter((role) => canSee(role, area))

    expect(rolesFor('trip-run-summary')).toEqual(['super_admin', 'admin', 'operations', 'accounts'])
    expect(canSee('customer', 'trip-run-summary')).toBe(false)
  })

  it('lets the super admin, accounts and operations add expenses (spec M6-03 AC-11, API M6-02)', () => {
    const rolesFor = (area: AdminArea) => STAFF_ROLE_LIST.filter((role) => canSee(role, area))

    expect(rolesFor('expense-adding')).toEqual(['super_admin', 'operations', 'accounts'])
    expect(addExpenseLink(RUN)).toBe('/admin/trip-runs/TR-2026-0004/expenses/new')
  })

  it("links one expense's read and edit pages (spec M6-04b Q1 A)", () => {
    expect(expensePageLink(EXPENSE)).toBe('/admin/trip-runs/TR-2026-0004/expenses/EX-2026-0009')
    expect(editExpenseLink(EXPENSE)).toBe('/admin/trip-runs/TR-2026-0004/expenses/EX-2026-0009/edit')
  })

  it('lets every staff role but sales read expenses, and only the super admin and accounts keep the books (spec M6-04)', () => {
    const rolesFor = (area: AdminArea) => STAFF_ROLE_LIST.filter((role) => canSee(role, area))

    expect(rolesFor('expenses')).toEqual(['super_admin', 'admin', 'operations', 'accounts'])
    expect(rolesFor('expense-books')).toEqual(['super_admin', 'accounts'])
  })

  it('lets every staff role but operations read payments, and only the super admin and accounts write them (spec M6-05)', () => {
    const rolesFor = (area: AdminArea) => STAFF_ROLE_LIST.filter((role) => canSee(role, area))

    expect(rolesFor('payments')).toEqual(['super_admin', 'admin', 'sales', 'accounts'])
    expect(rolesFor('payment-books')).toEqual(['super_admin', 'accounts'])
  })

  it('lets only the super admin and admins read the visitor log (spec M7-08 AC-1)', () => {
    const rolesFor = (area: AdminArea) => STAFF_ROLE_LIST.filter((role) => canSee(role, area))

    expect(rolesFor('visitors')).toEqual(['super_admin', 'admin'])
    expect(canSee('customer', 'visitors')).toBe(false)
  })

  it('lets only the super admin and admins see refused requests and block addresses (spec M7-09 AC-1)', () => {
    const rolesFor = (area: AdminArea) => STAFF_ROLE_LIST.filter((role) => canSee(role, area))

    expect(rolesFor('ip-blocks')).toEqual(['super_admin', 'admin'])
    expect(canSee('customer', 'ip-blocks')).toBe(false)
  })

  it('lets the super admin, admin and accounts read the reports (spec M6-06 AC-1)', () => {
    const rolesFor = (area: AdminArea) => STAFF_ROLE_LIST.filter((role) => canSee(role, area))

    expect(rolesFor('reports')).toEqual(['super_admin', 'admin', 'accounts'])
  })

  it('opens the gallery for operations and admins, hides files for admins, removes them for the super admin (spec M9-04 AC-6, AC-7, AC-10)', () => {
    const rolesFor = (area: AdminArea) => STAFF_ROLE_LIST.filter((role) => canSee(role, area))

    expect(rolesFor('gallery')).toEqual(['super_admin', 'admin', 'operations'])
    expect(rolesFor('gallery-hiding')).toEqual(['super_admin', 'admin'])
    expect(rolesFor('gallery-removing')).toEqual(['super_admin'])
  })

  it('links a quotation, and a new one for a lead (spec M4-03 AC-1, AC-9)', () => {
    expect(quotationPageLink({ number: 'QT-2026-0014' })).toBe('/admin/quotations/QT-2026-0014')
    expect(newQuotationLink({ leadNumber: 'TV 2611.58' })).toBe('/admin/quotations/new?leadId=TV-2611-58')
  })

  it('writes a lead number in an address with dashes, because the site skips addresses with a dot (spec M9-02 AC-1)', () => {
    expect(leadPageLink({ leadNumber: 'TV 2611.58' })).toBe('/admin/leads/TV-2611-58')
    expect(leadEditLink({ leadNumber: 'TV 2611.58' })).toBe('/admin/leads/TV-2611-58/edit')
  })

  it('lists Staff, under Admin, for the super admin only (M2-06 AC-1)', () => {
    expect(adminNavFor('super_admin').map((item) => [item.name, item.link, item.section])).toEqual([
      ['Dashboard', '/admin', 'Home'],
      ['Leads', '/admin/leads', 'Sales'],
      ['Quotations', '/admin/quotations', 'Sales'],
      ['Booking requests', '/admin/bookings', 'Sales'],
      ['Destinations', '/admin/destinations', 'Content'],
      ['Trips', '/admin/trips', 'Content'],
      ['Hotels', '/admin/hotels', 'Content'],
      ['Transport', '/admin/transport', 'Content'],
      ['Gallery', '/admin/gallery', 'Content'],
      ['Vendors', '/admin/vendors', 'Content'],
      ['Trip runs', '/admin/trip-runs', 'Operations'],
      ['Reports', '/admin/reports', 'Operations'],
      ['Reviews', '/admin/reviews', 'Admin'],
      ['Visitors', '/admin/visitors', 'Admin'],
      ['Blocked addresses', '/admin/ip-blocks', 'Admin'],
      ['Staff', '/admin/staff', 'Admin'],
    ])
  })

  it('lists only built items: Leads for lead roles, Quotations under Sales and Destinations, Trips, Hotels, Transport and Vendors under Content for every staff role, nothing for a customer (M2-05 AC-1, M3-02 to M3-06, M4-11 AC-3)', () => {
    const salesItems = [
      ['Dashboard', '/admin', 'Home'],
      ['Leads', '/admin/leads', 'Sales'],
      ['Quotations', '/admin/quotations', 'Sales'],
      ['Booking requests', '/admin/bookings', 'Sales'],
      ['Destinations', '/admin/destinations', 'Content'],
      ['Trips', '/admin/trips', 'Content'],
      ['Hotels', '/admin/hotels', 'Content'],
      ['Transport', '/admin/transport', 'Content'],
      ['Vendors', '/admin/vendors', 'Content'],
      ['Trip runs', '/admin/trip-runs', 'Operations'],
    ]
    const navOf = (role: Role) => adminNavFor(role).map((item) => [item.name, item.link, item.section])
    expect(navOf('sales')).toEqual([...salesItems, ['Reviews', '/admin/reviews', 'Admin']])
    // Spec M6-06 AC-1: Reports after Trip runs for admin and accounts, never for sales or operations.
    // Spec M9-04 AC-10: Gallery after Transport for admin and operations, never for sales or accounts.
    expect(navOf('admin')).toEqual([
      ...salesItems.slice(0, 8),
      ['Gallery', '/admin/gallery', 'Content'],
      ...salesItems.slice(8),
      ['Reports', '/admin/reports', 'Operations'],
      ['Reviews', '/admin/reviews', 'Admin'],
      ['Visitors', '/admin/visitors', 'Admin'],
      ['Blocked addresses', '/admin/ip-blocks', 'Admin'],
    ])
    const contentAndSales = ['Dashboard', 'Quotations', 'Booking requests', 'Destinations', 'Trips', 'Hotels']
    expect(adminNavFor('operations').map((item) => item.name)).toEqual([
      ...contentAndSales,
      'Transport',
      'Gallery',
      'Vendors',
      'Trip runs',
      'Reviews',
    ])
    expect(adminNavFor('accounts').map((item) => item.name)).toEqual([
      ...contentAndSales,
      'Transport',
      'Vendors',
      'Trip runs',
      'Reports',
    ])
    expect(adminNavFor('customer')).toEqual([])
  })

  it('lets only the super admin and admins assign leads (spec M2-05 Authorization behavior)', () => {
    expect(STAFF_ROLE_LIST.filter(canAssignLeads)).toEqual(['super_admin', 'admin'])
  })

  it('marks Dashboard only on /admin and other items on their nested pages', () => {
    expect(isAdminLinkActive('/admin', '/admin')).toBe(true)
    expect(isAdminLinkActive('/admin/leads', '/admin')).toBe(false)
    expect(isAdminLinkActive('/admin/leads/42', '/admin/leads')).toBe(true)
    expect(isAdminLinkActive('/admin/leadsx', '/admin/leads')).toBe(false)
    expect(isAdminLinkActive('/admin/quotations/new', '/admin/quotations')).toBe(true)
  })
})
