import { Toaster } from '@/app/_components/ui/sonner'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { Me } from '@/hooks/use-me'
import { authHandler, bareServerError } from '@/test/handlers/auth'
import { customerUser, salesUser } from '@/test/handlers/me'
import { InsideApp, loadsFresh } from '@/test/loads-fresh'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import AccountMenu from './AccountMenu'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const refresh = vi.fn()

beforeEach(() => {
  refresh.mockReset()
  vi.mocked(useRouter).mockReturnValue({ refresh } as unknown as ReturnType<typeof useRouter>)
})

async function openMenu(user: Me = customerUser) {
  renderWithQuery(
    <>
      <InsideApp>
        <AccountMenu user={user} />
      </InsideApp>
      <Toaster />
    </>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Account menu' }))
}

describe('AccountMenu (spec M2-01 AC-9)', () => {
  it("shows a customer's name, email, Profile and Sign out, without Admin or a role badge", async () => {
    await openMenu()

    expect(screen.getByRole('button', { name: 'Account menu' })).toHaveTextContent('AS')
    expect(screen.getByText('Amna Siddiqui')).toBeInTheDocument()
    expect(screen.getByText('amna.siddiqui@example.com')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Profile' })).toHaveAttribute('href', '/account/profile')
    expect(screen.getByRole('menuitem', { name: 'Sign out' })).toBeInTheDocument()
    expect(screen.queryByRole('menuitem', { name: 'Admin' })).not.toBeInTheDocument()
    expect(screen.queryByText('Customer')).not.toBeInTheDocument()
  })

  it("lists a customer's account pages before Profile (spec M5-01 AC-2)", async () => {
    await openMenu()

    expect(screen.getByRole('menuitem', { name: 'My account' })).toHaveAttribute('href', '/account')
    const names = screen.getAllByRole('menuitem').map((item) => item.textContent)
    expect(names).toEqual([
      'My account',
      'My quotes',
      'My trips',
      'My bookings',
      'My payments',
      'My reviews',
      'Profile',
      'Sign out',
    ])
    expect(screen.getByRole('menuitem', { name: 'My quotes' })).toHaveAttribute('href', '/account/quotes')
  })

  it('keeps staff to Profile and Admin, without account pages (spec M5-01 AC-2)', async () => {
    await openMenu(salesUser)

    expect(screen.queryByRole('menuitem', { name: 'My account' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Profile', 'Admin', 'Sign out'])
  })

  it('shows the role badge and Admin for staff only (Q2)', async () => {
    await openMenu(salesUser)

    expect(screen.getByText('Sales')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Admin' })).toHaveAttribute('href', '/admin')
  })

  it.each([
    ['My account', customerUser],
    ['Profile', customerUser],
    ['Admin', salesUser],
  ])('opens %s as a fresh page (spec M9-08 AC-4)', async (name, user) => {
    await openMenu(user)

    expect(loadsFresh(screen.getByRole('menuitem', { name }))).toBe(true)
  })

  it('signs out and says so', async () => {
    const signOut = authHandler('sign-out', () => Response.json({ success: true }))
    server.use(signOut.handler)
    await openMenu()

    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))

    expect(await screen.findByText('You are signed out')).toBeInTheDocument()
    expect(signOut.bodies).toHaveLength(1)
    expect(refresh).toHaveBeenCalled()
  })

  it('says so when signing out fails', async () => {
    server.use(authHandler('sign-out', bareServerError).handler)
    await openMenu()

    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))

    expect(await screen.findByText('We could not sign you out. Please try again.')).toBeInTheDocument()
    expect(refresh).not.toHaveBeenCalled()
  })
})
