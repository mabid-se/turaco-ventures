import { screen, within } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { customerUser, meHandler, meUnauthorized, STAFF_ROLES, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie, setRequestPath } from '@/test/server-request'
import GalleryButton from './_components/GalleryPicker/GalleryButton'
import AdminLayout, { metadata } from './layout'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  usePathname: () => '/admin',
  useRouter: () => ({ refresh: vi.fn(), replace: vi.fn(), push: vi.fn() }),
}))

afterEach(() => {
  setRequestCookie('')
  setRequestPath('')
  vi.restoreAllMocks()
})

const open = () => AdminLayout({ children: <p>Page body</p> })

const signedInAs = (user: object, extraCookie = '') => {
  setRequestCookie(`${SESSION_COOKIE}${extraCookie}`)
  server.use(meHandler(() => HttpResponse.json(user)).handler)
}

describe('/admin layout (spec M2-03)', () => {
  it('keeps every admin page out of search (AC-9)', () => {
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('links the staff app manifest, so staff can install it (spec M6-07 AC-2)', () => {
    expect(metadata.manifest).toBe('/staff.webmanifest')
  })

  it('sends a stale or revoked session to /login with the page as next (AC-1)', async () => {
    setRequestCookie(SESSION_COOKIE)
    setRequestPath('/admin/leads?status=new')
    server.use(meHandler(meUnauthorized).handler)

    expect(await redirectTarget(open())).toBe('/login?next=%2Fadmin%2Fleads%3Fstatus%3Dnew')
  })

  it('redirects a signed-in customer to /403 without rendering the page (AC-2)', async () => {
    signedInAs(customerUser)

    expect(await redirectTarget(open())).toBe('/403')
  })

  it.each(STAFF_ROLES)('shows the admin shell around the page for %s (AC-3)', async (role) => {
    signedInAs(staffUser(role))

    renderWithQuery(await open())

    expect(within(screen.getByRole('main')).getByText('Page body')).toBeInTheDocument()
    const menu = screen.getByRole('navigation', { name: 'Admin' })
    expect(within(menu).getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/admin')
    expect(screen.getByRole('button', { name: 'Account menu' })).toHaveTextContent('AK')
  })

  it('keeps the rail open when the browser remembers it open (AC-6)', async () => {
    signedInAs(staffUser('sales'), '; turaco_admin_rail=open')

    renderWithQuery(await open())

    expect(screen.getByRole('button', { name: 'Collapse menu' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('lets the error page show when the API is down, never a false sign-out (Error behavior)', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    setRequestCookie(SESSION_COOKIE)
    server.use(
      meHandler(() => HttpResponse.json({ statusCode: 503, message: 'Down', errors: [] }, { status: 503 })).handler,
    )

    await expect(open()).rejects.toThrow()
  })

  it.each([
    ['operations', 1],
    ['sales', 0],
  ] as const)('offers "Choose from gallery" by role: %s (spec M9-04 AC-9, AC-10)', async (role, count) => {
    signedInAs(staffUser(role))
    const button = <GalleryButton place="Naran" backLabel="Back" added={[]} room={1} limit={20} onPick={vi.fn()} />

    renderWithQuery(await AdminLayout({ children: button }))

    expect(screen.queryAllByRole('button', { name: 'Choose from gallery' })).toHaveLength(count)
  })
})
