import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { customerUser, meHandler } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import VerifyEmailPage, { metadata } from './page'

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}))
vi.mock('next/headers', () => import('@/test/server-request'))

afterEach(() => setRequestCookie(''))

describe('/verify-email page (spec M2-01 AC-1, AC-5)', () => {
  it('exports noindex metadata with a title', () => {
    expect(metadata.title).toBe('Verify your email | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('shows the expired card when Better Auth sends an error back', async () => {
    renderWithQuery(await VerifyEmailPage({ searchParams: Promise.resolve({ error: 'TOKEN_EXPIRED' }) }))

    expect(screen.getByRole('heading', { level: 1, name: 'This link has expired' })).toBeInTheDocument()
  })

  it('sends a signed-in customer to the home page (spec M2-01c AC-1)', async () => {
    setRequestCookie(SESSION_COOKIE)
    server.use(meHandler(() => HttpResponse.json(customerUser)).handler)

    expect(await redirectTarget(VerifyEmailPage({ searchParams: Promise.resolve({}) }))).toBe('/')
  })
})
