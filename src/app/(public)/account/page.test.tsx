import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { myBookingRequestsHandler, myItinerariesHandler, myQuotesHandler } from '@/test/handlers/account'
import { customerUser, meHandler, meUnauthorized, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import AccountPage, { metadata } from './page'
import { axeViolations } from '@/test/axe'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/account',
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}))

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/account (spec M5-01)', () => {
  it('is titled "My account"', () => {
    expect(metadata.title).toBe('My account | Turaco Ventures')
  })

  it('greets the customer by first name in the account band (AC-1, AC-4)', async () => {
    server.use(
      meHandler(() => HttpResponse.json(customerUser)).handler,
      myItinerariesHandler().handler,
      myQuotesHandler().handler,
      myBookingRequestsHandler().handler,
    )

    renderWithQuery((await AccountPage())!)

    expect(screen.getByRole('heading', { level: 1, name: 'Welcome back, Amna' })).toBeInTheDocument()
    expect(screen.getByText('Your trips, quotes and bookings in one place.')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Your account' })).toBeInTheDocument()
  })

  it.each(['super_admin', 'sales', 'accounts'] as const)('sends %s staff to their profile (AC-3)', async (role) => {
    server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)

    expect(await redirectTarget(AccountPage())).toBe('/account/profile')
  })

  it('sends a signed-out visitor to sign in', async () => {
    server.use(meHandler(meUnauthorized).handler)

    expect(await redirectTarget(AccountPage())).toMatch(/^\/login/)
  })
})

describe('/account accessibility (spec M7-01 AC-1, AC-7, AC-11)', () => {
  it('has no problems axe can find', async () => {
    server.use(
      meHandler(() => HttpResponse.json(customerUser)).handler,
      myItinerariesHandler().handler,
      myQuotesHandler().handler,
      myBookingRequestsHandler().handler,
    )
    const { container } = renderWithQuery((await AccountPage())!)
    await screen.findByRole('heading', { level: 1, name: 'Welcome back, Amna' })

    expect(await axeViolations(container)).toEqual([])
  })
})
