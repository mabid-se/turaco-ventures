import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { usePathname } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import SiteHeader from '.'

// The route decides the header mode; outside a Next.js request there is no router, so the path is set here.
vi.mock('next/navigation', () => ({ usePathname: vi.fn() }))

beforeEach(() => {
  vi.mocked(usePathname).mockReturnValue('/status')
})

afterEach(() => {
  window.scrollY = 0
})

describe('SiteHeader', () => {
  it('shows the home logo link, main nav, Request a quote, theme toggle and Menu button', () => {
    render(<SiteHeader />)

    expect(screen.getByRole('link', { name: 'Turaco Ventures, home' })).toHaveAttribute('href', '/')
    expect(screen.getByText('Mountains are calling you')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Request a quote' })).toHaveAttribute('href', '/request-quote')
    expect(screen.getByRole('button', { name: 'Dark mode' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument()
  })

  it('is solid on routes without a photo hero and carries both logo files', () => {
    render(<SiteHeader />)

    const header = screen.getByRole('banner')
    expect(header).toHaveAttribute('data-overlay', 'false')
    expect(header).toHaveAttribute('data-solid', 'true')
    const sources = within(screen.getByRole('link', { name: 'Turaco Ventures, home' }))
      .getAllByRole('presentation')
      .map((img) => img.getAttribute('src') ?? '')
    expect(sources.some((src) => src.includes('logo.png'))).toBe(true)
    expect(sources.some((src) => src.includes('logo-on-dark.png'))).toBe(true)
  })

  // Spec M1-01 AC-1: the home page has a photo hero, so the header starts transparent over it.
  it('uses the overlay header on the home page and turns solid after scrolling', () => {
    vi.mocked(usePathname).mockReturnValue('/')
    render(<SiteHeader />)

    const header = screen.getByRole('banner')
    expect(header).toHaveAttribute('data-overlay', 'true')
    expect(header).toHaveAttribute('data-solid', 'false')

    act(() => {
      window.scrollY = 9
      window.dispatchEvent(new Event('scroll'))
    })
    expect(header).toHaveAttribute('data-solid', 'true')
  })

  // Spec M1-02 AC-2: the about photo hero and the contact title band sit under the transparent header too.
  it.each([
    '/about',
    '/contact',
    '/destinations',
    '/destinations/naran-kaghan-valley',
    '/trips',
    '/trips/naran-kaghan-babusar',
    // Spec M1-05 AC-1, AC-3: the hotels and transport photo bands.
    '/hotels',
    '/transport',
    // Spec M1-07 AC-9, AC-10: the legal pages' title band.
    '/privacy',
    '/terms',
  ])('uses the overlay header on %s', (path) => {
    vi.mocked(usePathname).mockReturnValue(path)
    render(<SiteHeader />)

    expect(screen.getByRole('banner')).toHaveAttribute('data-overlay', 'true')
    expect(screen.getByRole('banner')).toHaveAttribute('data-solid', 'false')
  })

  it('keeps the solid header on other routes', () => {
    vi.mocked(usePathname).mockReturnValue('/status')
    render(<SiteHeader />)

    expect(screen.getByRole('banner')).toHaveAttribute('data-overlay', 'false')
    expect(screen.getByRole('banner')).toHaveAttribute('data-solid', 'true')
  })

  it('opens the mobile menu from the header', async () => {
    render(<SiteHeader />)

    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))

    expect(screen.getByRole('navigation', { name: 'Mobile' })).toBeInTheDocument()
  })
})
