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
    expect(tabs.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Overview',
      'My quotes',
      'My trips',
      'My bookings',
      'My payments',
      'My reviews',
      'Profile',
    ])
  })

  it("marks My quotes on a quote's page (spec M5-02)", () => {
    vi.mocked(usePathname).mockReturnValue('/account/quotes/3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f')
    render(<AccountTabs />)

    expect(screen.getByRole('link', { name: 'My quotes' })).toHaveAttribute('href', '/account/quotes')
    expect(screen.getByRole('link', { name: 'My quotes' })).toHaveAttribute('aria-current', 'page')
  })

  it('changes tab without crashing when the browser scroll returns a value (newer Chrome)', () => {
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView').mockReturnValue(Promise.resolve() as never)
    vi.mocked(usePathname).mockReturnValue('/account')
    const { rerender } = render(<AccountTabs />)

    vi.mocked(usePathname).mockReturnValue('/account/quotes')
    expect(() => rerender(<AccountTabs />)).not.toThrow()
    expect(screen.getByRole('link', { name: 'My quotes' })).toHaveAttribute('aria-current', 'page')
    scroll.mockRestore()
  })

  it('marks Profile on the profile page, not Overview', () => {
    vi.mocked(usePathname).mockReturnValue('/account/profile')
    render(<AccountTabs />)

    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current')
  })
})
