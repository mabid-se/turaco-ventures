import { render, screen, within } from '@testing-library/react'
import { usePathname } from 'next/navigation'
import { describe, expect, it, vi } from 'vitest'

import AccountTabs from './AccountTabs'

vi.mock('next/navigation', () => ({ usePathname: vi.fn() }))

describe('AccountTabs (spec M5-01 AC-1)', () => {
  it('links every built account page and marks the current one', () => {
    vi.mocked(usePathname).mockReturnValue('/account')
    render(<AccountTabs />)

    const tabs = within(screen.getByRole('navigation', { name: 'Your account' }))
    expect(tabs.getByRole('link', { name: 'Overview' })).toHaveAttribute('href', '/account')
    expect(tabs.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page')
    expect(tabs.getByRole('link', { name: 'Profile' })).toHaveAttribute('href', '/account/profile')
    expect(tabs.getByRole('link', { name: 'Profile' })).not.toHaveAttribute('aria-current')
  })

  it('marks Profile on the profile page, not Overview', () => {
    vi.mocked(usePathname).mockReturnValue('/account/profile')
    render(<AccountTabs />)

    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current')
  })
})
