import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { AdminNavItem } from '@/lib/auth'
import { authHandler } from '@/test/handlers/auth'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import CommandPalette from './CommandPalette'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const push = vi.fn()
const replace = vi.fn()

beforeEach(() => {
  push.mockReset()
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ push, replace, refresh: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

const ITEMS: AdminNavItem[] = [
  { name: 'Dashboard', link: '/admin', area: 'dashboard', section: 'Home' },
  { name: 'Leads', link: '/admin/leads', area: 'leads', section: 'Sales' },
]

const show = (onOpenChange = vi.fn()) => {
  renderWithQuery(<CommandPalette open onOpenChange={onOpenChange} items={ITEMS} />)
  return onOpenChange
}

const optionNames = () => screen.queryAllByRole('option').map((option) => option.textContent)

describe('CommandPalette (spec M2-03 AC-11)', () => {
  it("lists the role's pages under Go to and the account actions under Account", () => {
    show()

    const dialog = screen.getByRole('dialog', { name: 'Search and go to' })
    expect(within(dialog).getByRole('combobox', { name: 'Search pages' })).toHaveFocus()
    expect(within(dialog).getByText('Go to')).toBeInTheDocument()
    expect(within(dialog).getByText('Account')).toBeInTheDocument()
    expect(optionNames()).toEqual(['Dashboard Home', 'Leads Sales', 'Profile', 'View website', 'Sign out'])
  })

  it('filters as the person types, and says when nothing matches', async () => {
    show()

    await userEvent.type(screen.getByRole('combobox', { name: 'Search pages' }), 'lea')
    expect(optionNames()).toEqual(['Leads Sales'])

    await userEvent.type(screen.getByRole('combobox', { name: 'Search pages' }), 'zzz')
    expect(optionNames()).toEqual([])
    expect(screen.getByText('No pages match your search')).toBeInTheDocument()
  })

  it('announces "no match" to screen readers in a status region that stays mounted (WCAG 4.1.3)', async () => {
    show()
    const status = screen.getByRole('status')
    expect(status).toBeEmptyDOMElement()

    await userEvent.type(screen.getByRole('combobox', { name: 'Search pages' }), 'zzz')

    expect(status).toHaveTextContent('No pages match your search')
  })

  it('opens the chosen page with the arrows and Enter, and closes', async () => {
    const onOpenChange = show()

    await userEvent.keyboard('{ArrowDown}{Enter}')

    expect(push).toHaveBeenCalledWith('/admin/leads')
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('signs out from the Account group and opens /login', async () => {
    server.use(authHandler('sign-out', () => Response.json({ success: true })).handler)
    show()

    await userEvent.click(screen.getByRole('option', { name: 'Sign out' }))

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login'))
  })

  it('closes on Escape', async () => {
    const onOpenChange = show()

    await userEvent.keyboard('{Escape}')

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})
