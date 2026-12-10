import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { sessionHandler } from '@/test/handlers/auth'
import { customerUser, sessionMeHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import RequestBookingButton from './RequestBookingButton'

vi.mock('next/navigation', () => ({
  usePathname: () => '/hotels',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}))

const RIVERSIDE = { kind: 'hotel', id: 'h1', name: 'Riverside Hotel', line: 'Naran · PKR 9,500 a night' } as const
const signedInAs = (user: object) =>
  server.use(sessionHandler(true).handler, sessionMeHandler(() => HttpResponse.json(user)).handler)

describe('RequestBookingButton (spec M5-05 AC-1)', () => {
  it('opens the booking dialog for a customer', async () => {
    signedInAs(customerUser)
    renderWithQuery(<RequestBookingButton item={RIVERSIDE} />)

    await userEvent.click(await screen.findByRole('button', { name: 'Request booking for Riverside Hotel' }))

    expect(await screen.findByRole('dialog', { name: 'Request a booking' })).toBeInTheDocument()
  })

  it('sends a signed-out visitor to sign in and back to this page', async () => {
    renderWithQuery(<RequestBookingButton item={RIVERSIDE} />)

    expect(
      await screen.findByRole('link', { name: 'Request booking for Riverside Hotel (sign in first)' }),
    ).toHaveAttribute('href', '/login?next=%2Fhotels')
  })

  it('shows staff nothing', async () => {
    const me = sessionMeHandler(() => HttpResponse.json(staffUser('sales')))
    server.use(sessionHandler(true).handler, me.handler)
    renderWithQuery(<RequestBookingButton item={RIVERSIDE} />)

    await vi.waitFor(() => expect(me.requests).toHaveLength(1))
    expect(screen.queryByRole('button', { name: /Request booking/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Request booking/ })).not.toBeInTheDocument()
  })
})
