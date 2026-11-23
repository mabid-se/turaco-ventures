import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { customerUser, meHandler, meUnauthorized } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import LoginPage, { metadata } from './page'

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}))
vi.mock('next/headers', () => import('@/test/server-request'))

afterEach(() => {
  setRequestCookie('')
  vi.restoreAllMocks()
})

const open = (params: Record<string, string> = {}) => LoginPage({ searchParams: Promise.resolve(params) })

describe('/login page (spec M2-01 AC-1, AC-2)', () => {
  it('exports noindex metadata with a title', () => {
    expect(metadata.title).toBe('Sign in | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('passes a safe next on to the register link', async () => {
    renderWithQuery(await open({ next: '/admin/leads' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/register?next=%2Fadmin%2Fleads',
    )
  })
})

describe('/login when signed in (spec M2-01c AC-1, AC-2)', () => {
  it('sends a signed-in staff member to /admin', async () => {
    setRequestCookie(SESSION_COOKIE)
    server.use(meHandler().handler)

    expect(await redirectTarget(open())).toBe('/admin')
  })

  it('sends a signed-in customer to a safe next page', async () => {
    setRequestCookie(SESSION_COOKIE)
    server.use(meHandler(() => HttpResponse.json(customerUser)).handler)

    expect(await redirectTarget(open({ next: '/trips/hunza' }))).toBe('/trips/hunza')
  })
})

describe('/login with no session or a stale one (spec M2-01c AC-3)', () => {
  it('shows the form without a session cookie and asks the API nothing', async () => {
    const me = meHandler()
    server.use(me.handler)

    renderWithQuery(await open())

    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(me.requests).toHaveLength(0)
  })

  it('shows the form when the API no longer accepts the cookie (401)', async () => {
    setRequestCookie(SESSION_COOKIE)
    server.use(meHandler(meUnauthorized).handler)

    renderWithQuery(await open())

    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
  })
})

describe('/login when the API is down (spec M2-01c AC-4, Q3)', () => {
  it('shows the form when GET /me fails or cannot be reached', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    setRequestCookie(SESSION_COOKIE)
    for (const answer of [() => HttpResponse.json({}, { status: 500 }), () => HttpResponse.error()]) {
      server.use(meHandler(answer).handler)

      const { unmount } = renderWithQuery(await open())

      expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
      unmount()
    }
  })
})

describe('/login with Google and Facebook (spec M2-02 AC-1, AC-3, AC-5)', () => {
  it('shows both buttons above the email form', async () => {
    renderWithQuery(await open())

    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue with Facebook' })).toBeInTheDocument()
  })

  it('shows the message for the error Google or Facebook sent back, with next kept', async () => {
    renderWithQuery(await open({ next: '/trips/hunza', error: 'account_not_linked' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'This email already has an account. Sign in with your email and password.',
    )
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/register?next=%2Ftrips%2Fhunza',
    )
  })

  it('sends a person who comes back signed in on to their landing page (AC-3, M2-01c)', async () => {
    setRequestCookie(SESSION_COOKIE)
    server.use(meHandler(() => HttpResponse.json(customerUser)).handler)

    expect(await redirectTarget(open({ next: '/trips/hunza' }))).toBe('/trips/hunza')
  })
})
