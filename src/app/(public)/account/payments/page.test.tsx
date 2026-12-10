import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { myPaymentsHandler } from '@/test/handlers/account'
import { customerUser, meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'

import MyPaymentsPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/account/payments',
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}))

const props = (page?: string) => ({ searchParams: Promise.resolve(page === undefined ? {} : { page }) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/account/payments (spec M5-04)', () => {
  it('is titled "My payments"', () => {
    expect(metadata.title).toBe('My payments | Turaco Ventures')
  })

  it('shows the band with My payments current and asks for the page in the URL (AC-1, AC-6)', async () => {
    server.use(meHandler(() => HttpResponse.json(customerUser)).handler)
    const payments = myPaymentsHandler()
    server.use(payments.handler)

    renderWithQuery((await MyPaymentsPage(props('3')))!)

    expect(screen.getByRole('heading', { level: 1, name: 'My payments' })).toBeInTheDocument()
    expect(screen.getByText('Payments we recorded for your trips. Download a receipt any time.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'My payments' })).toHaveAttribute('aria-current', 'page')
    await screen.findByText('1 payment')
    expect(new URL(payments.requests[0]!.url).searchParams.get('page')).toBe('3')
  })

  it('sends staff to their profile', async () => {
    server.use(meHandler(() => HttpResponse.json(staffUser('accounts'))).handler)

    expect(await redirectTarget(MyPaymentsPage(props()))).toBe('/account/profile')
  })
})
