import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { usePathname, useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { sessionHandler } from '@/test/handlers/auth'
import { customerUser, sessionMeHandler } from '@/test/handlers/me'
import { InsideApp, loadsFresh } from '@/test/loads-fresh'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import SiteHeader from '.'

// The route decides the header mode; outside a Next.js request there is no router, so the path is set here.
vi.mock('next/navigation', () => ({ usePathname: vi.fn(), useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(usePathname).mockReturnValue('/status')
  vi.mocked(useRouter).mockReturnValue({ refresh: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})

afterEach(() => {
  window.scrollY = 0
})

describe('SiteHeader', () => {
  it('shows the home logo link, main nav, Request a quote, theme toggle and Menu button', () => {
    renderWithQuery(<SiteHeader />)

    expect(screen.getByRole('link', { name: 'Turaco Ventures, home' })).toHaveAttribute('href', '/')
    expect(screen.getByText('Mountains are calling you')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Request a quote' })).toHaveAttribute('href', '/request-quote')
    expect(screen.getByRole('button', { name: 'Dark mode' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument()
  })

  it('is solid on routes without a photo hero and carries both logo files', () => {
    renderWithQuery(<SiteHeader />)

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
    renderWithQuery(<SiteHeader />)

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
    renderWithQuery(<SiteHeader />)

    expect(screen.getByRole('banner')).toHaveAttribute('data-overlay', 'true')
    expect(screen.getByRole('banner')).toHaveAttribute('data-solid', 'false')
  })

  it('keeps the solid header on other routes', () => {
    vi.mocked(usePathname).mockReturnValue('/status')
    renderWithQuery(<SiteHeader />)

    expect(screen.getByRole('banner')).toHaveAttribute('data-overlay', 'false')
    expect(screen.getByRole('banner')).toHaveAttribute('data-solid', 'true')
  })

  it('opens the mobile menu from the header', async () => {
    renderWithQuery(<SiteHeader />)

    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))

    expect(screen.getByRole('navigation', { name: 'Mobile' })).toBeInTheDocument()
  })

  // Spec M2-01 AC-9: the visitor's account in the header.
  it('shows Sign in with the current page as next while signed out', async () => {
    renderWithQuery(<SiteHeader />)

    expect(await screen.findByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login?next=%2Fstatus')
    expect(screen.queryByRole('button', { name: 'Account menu' })).not.toBeInTheDocument()
  })

  it('opens Sign in as a fresh page (spec M9-08 AC-4)', async () => {
    renderWithQuery(
      <InsideApp>
        <SiteHeader />
      </InsideApp>,
    )

    expect(loadsFresh(await screen.findByRole('link', { name: 'Sign in' }))).toBe(true)
  })

  it('has Sign in in the mobile menu while signed out', async () => {
    renderWithQuery(<SiteHeader />)
    await screen.findByRole('link', { name: 'Sign in' })

    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))

    const mobile = within(screen.getByRole('navigation', { name: 'Mobile' }))
    expect(mobile.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login?next=%2Fstatus')
  })

  it('shows the account menu instead of Sign in once signed in', async () => {
    server.use(sessionHandler(true).handler, sessionMeHandler(() => HttpResponse.json(customerUser)).handler)
    renderWithQuery(<SiteHeader />)

    expect(await screen.findByRole('button', { name: 'Account menu' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
  })

  it('shows the signed-out header when the API fails', async () => {
    server.use(sessionHandler(true).handler, sessionMeHandler(() => new HttpResponse(null, { status: 500 })).handler)
    renderWithQuery(<SiteHeader />)

    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument()
  })
})

describe('SiteHeader logo name (spec M7-01 AC-7)', () => {
  it('keeps the tagline out of the home link name, so the name starts with the words shown', () => {
    renderWithQuery(<SiteHeader />)

    const home = screen.getByRole('link', { name: 'Turaco Ventures, home' })
    expect(within(home).getByText('Mountains are calling you')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('link', { name: 'Turaco Ventures, home' })).not.toHaveAttribute('aria-label')
  })
})
