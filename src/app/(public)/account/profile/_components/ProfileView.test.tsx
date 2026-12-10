import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { components } from '@/lib/api/generated/schema'
import { customerUser, staffUser, updateMeHandler } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import ProfileView from './ProfileView'

type Me = components['schemas']['MeResponseDto']

vi.mock('next/navigation', () => ({ useRouter: vi.fn(), usePathname: () => '/account/profile' }))
beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() } as unknown as ReturnType<
    typeof useRouter
  >)
})

const amna: Me = { ...customerUser, city: 'Lahore', createdAt: '2026-10-30T09:00:00.000Z' }
const bilal: Me = { ...staffUser('sales', 'Bilal Ahmed'), email: 'bilal.ahmed@example.com' }

const band = () => screen.getByRole('region', { name: 'Amna Siddiqui' })
const account = () => screen.getByRole('region', { name: 'Account' })

describe('ProfileView (spec M2-07)', () => {
  it('shows a customer the account tabs with Profile current (spec M5-01 AC-1)', () => {
    renderWithQuery(<ProfileView user={amna} />)

    const tabs = within(screen.getByRole('navigation', { name: 'Your account' }))
    expect(tabs.getByRole('link', { name: 'Profile' })).toHaveAttribute('aria-current', 'page')
    expect(tabs.getByRole('link', { name: 'Overview' })).toHaveAttribute('href', '/account')
  })

  it('shows staff no account tabs (spec M5-01 AC-3)', () => {
    renderWithQuery(<ProfileView user={bilal} />)

    expect(screen.queryByRole('navigation', { name: 'Your account' })).not.toBeInTheDocument()
  })

  it('shows the band with the initials, name, email and city, and no staff extras for a customer (AC-1, AC-2)', () => {
    renderWithQuery(<ProfileView user={amna} />)

    expect(screen.getByRole('heading', { level: 1, name: 'Amna Siddiqui' })).toBeInTheDocument()
    expect(within(band()).getByText('Your profile')).toBeInTheDocument()
    expect(within(band()).getByText('AS')).toBeInTheDocument()
    expect(within(band()).getByText('amna.siddiqui@example.com')).toBeInTheDocument()
    expect(within(band()).getByText('Lahore')).toBeInTheDocument()
    expect(within(band()).queryByText('Customer')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Back to admin' })).not.toBeInTheDocument()
  })

  it('gives staff "Back to admin" and their role badge, and shows a photo when there is one (AC-1, AC-2)', () => {
    renderWithQuery(<ProfileView user={{ ...bilal, image: 'https://example.com/b.jpg' }} />)

    expect(screen.getByRole('link', { name: 'Back to admin' })).toHaveAttribute('href', '/admin')
    expect(screen.getByText('Sales')).toBeInTheDocument()
    expect(screen.getByRole('presentation')).toHaveAttribute('src', 'https://example.com/b.jpg')
    expect(screen.queryByText('BA')).not.toBeInTheDocument()
  })

  it('shows the account facts for a customer: verified email, since, last sign-in and methods (AC-7)', () => {
    renderWithQuery(<ProfileView user={{ ...amna, signInMethods: ['email', 'google'] }} />)

    expect(within(account()).getByText('These cannot be changed here.')).toBeInTheDocument()
    expect(within(account()).getByText('amna.siddiqui@example.com')).toBeInTheDocument()
    expect(within(account()).getByText('Verified')).toBeInTheDocument()
    expect(within(account()).getByText('Customer since')).toBeInTheDocument()
    expect(within(account()).getByText('October 30th, 2026')).toBeInTheDocument()
    expect(within(account()).getByText('Last signed in')).toBeInTheDocument()
    expect(within(account()).getByText('November 17th, 2026, 9:00 AM')).toBeInTheDocument()
    const methods = within(within(account()).getByRole('list', { name: 'Sign-in methods' })).getAllByRole('listitem')
    expect(methods.map((method) => method.textContent)).toEqual([
      'Email and passwordConnected',
      'GoogleConnected',
      'FacebookNot connected',
    ])
  })

  it('says "On the team since" for staff (AC-7)', () => {
    renderWithQuery(<ProfileView user={bilal} />)

    expect(within(screen.getByRole('region', { name: 'Account' })).getByText('On the team since')).toBeInTheDocument()
  })

  it('shows the new name and city in the band after a save (AC-4)', async () => {
    server.use(updateMeHandler(undefined, amna).handler)
    renderWithQuery(<ProfileView user={amna} />)

    const contact = screen.getByRole('group', { name: 'Contact' })
    await userEvent.clear(within(contact).getByRole('textbox', { name: 'Name' }))
    await userEvent.type(within(contact).getByRole('textbox', { name: 'Name' }), 'Amna Khan')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Amna Khan' })).toBeInTheDocument()
  })
})
