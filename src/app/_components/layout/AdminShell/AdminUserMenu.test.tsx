import { Toaster } from '@/app/_components/ui/sonner'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { authHandler, bareServerError } from '@/test/handlers/auth'
import { staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import AdminUserMenu from './AdminUserMenu'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const replace = vi.fn()

beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace, refresh: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

async function openMenu() {
  renderWithQuery(
    <>
      <AdminUserMenu user={staffUser('admin', 'Zainab Ali')} />
      <Toaster />
    </>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Account menu' }))
}

describe('AdminUserMenu (spec M2-03 AC-5, AC-10)', () => {
  it('shows the name, email, role badge, Profile, View website and Sign out', async () => {
    await openMenu()

    expect(screen.getByRole('button', { name: 'Account menu' })).toHaveTextContent('ZA')
    expect(screen.getByText('Zainab Ali')).toBeInTheDocument()
    expect(screen.getByText('ayesha@example.com')).toBeInTheDocument()
    expect(screen.getByText('Admin')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Profile' })).toHaveAttribute('href', '/account/profile')
    expect(screen.getByRole('menuitem', { name: 'View website' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('menuitem', { name: 'Sign out' })).toBeInTheDocument()
  })

  it('signs out and opens /login', async () => {
    server.use(authHandler('sign-out', () => Response.json({ success: true })).handler)
    await openMenu()

    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login'))
  })

  it('stays and says so when the sign-out fails', async () => {
    server.use(authHandler('sign-out', bareServerError).handler)
    await openMenu()

    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))

    expect(await screen.findByText('We could not sign you out. Please try again.')).toBeInTheDocument()
    expect(replace).not.toHaveBeenCalled()
  })
})
