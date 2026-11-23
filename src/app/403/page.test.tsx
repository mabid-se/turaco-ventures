import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { customerUser, meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import ForbiddenPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  usePathname: () => '/403',
  useRouter: () => ({ refresh: vi.fn(), replace: vi.fn(), push: vi.fn() }),
}))

afterEach(() => setRequestCookie(''))

const signedInAs = (user: object) => {
  setRequestCookie(SESSION_COOKIE)
  server.use(meHandler(() => HttpResponse.json(user)).handler)
}

const HEADING = { level: 1, name: 'You do not have access to this page' } as const

describe('/403 page (spec M2-03 AC-2, AC-7, AC-9)', () => {
  it('is titled No access and kept out of search', () => {
    expect(metadata.title).toBe('No access | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('sends a signed-out visitor to /login', async () => {
    expect(await redirectTarget(ForbiddenPage())).toBe('/login')
  })

  it('shows staff the message inside the admin shell, naming their role', async () => {
    signedInAs(staffUser('operations', 'Usman Tariq'))

    renderWithQuery(await ForbiddenPage())

    expect(screen.getByRole('heading', HEADING)).toBeInTheDocument()
    expect(screen.getByText('Error 403')).toBeInTheDocument()
    expect(screen.getByText(/If you need it for your work, ask the Turaco admin\./)).toHaveTextContent(
      'Your role, Operations, cannot open it.',
    )
    expect(screen.getByRole('link', { name: 'Back to the dashboard' })).toHaveAttribute('href', '/admin')
    expect(screen.getByRole('navigation', { name: 'Admin' })).toBeInTheDocument()
  })

  it('shows a customer the message in the sign-in frame, without the admin shell', async () => {
    signedInAs(customerUser)

    renderWithQuery(await ForbiddenPage())

    expect(screen.getByRole('heading', HEADING)).toBeInTheDocument()
    expect(screen.getByText(/This page is for the Turaco team\./)).toHaveTextContent(
      'You are signed in as amna.siddiqui@example.com, a customer account.',
    )
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('button', { name: 'Sign in with another account' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Admin' })).not.toBeInTheDocument()
  })
})
