import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { meHandler } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import AcceptInvitePage, { metadata } from './page'

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock('next/headers', () => import('@/test/server-request'))

afterEach(() => {
  setRequestCookie('')
  vi.restoreAllMocks()
})

describe('/accept-invite page (spec M2-01 AC-1, AC-8)', () => {
  it('exports noindex metadata with a title', () => {
    expect(metadata.title).toBe('Join the Turaco team | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('shows the invalid card without a token', async () => {
    renderWithQuery(await AcceptInvitePage({ searchParams: Promise.resolve({}) }))

    expect(screen.getByRole('heading', { name: 'This invite link is not valid' })).toBeInTheDocument()
  })
})

describe('/accept-invite when signed in (spec M2-01c AC-5, Q1)', () => {
  it('shows the sign-out card with the user from GET /me and their landing page', async () => {
    setRequestCookie(SESSION_COOKIE)
    server.use(meHandler().handler)

    renderWithQuery(await AcceptInvitePage({ searchParams: Promise.resolve({ token: 'sample-token' }) }))

    expect(
      screen.getByText('You are signed in as Ayesha Khan (ayesha@example.com). Sign out to accept this invite.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue as Ayesha Khan' })).toHaveAttribute('href', '/admin')
  })

  it('shows the normal flow when GET /me fails (spec M2-01c AC-4)', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    setRequestCookie(SESSION_COOKIE)
    server.use(meHandler(() => HttpResponse.json({}, { status: 500 })).handler)

    renderWithQuery(await AcceptInvitePage({ searchParams: Promise.resolve({}) }))

    expect(screen.getByRole('heading', { name: 'This invite link is not valid' })).toBeInTheDocument()
  })
})
