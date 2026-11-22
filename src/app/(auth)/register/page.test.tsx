import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { meHandler } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import RegisterPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))

afterEach(() => setRequestCookie(''))

describe('/register page (spec M2-01 AC-1, AC-4)', () => {
  it('exports noindex metadata with a title', () => {
    expect(metadata.title).toBe('Create your account | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('keeps a safe next on the sign-in link', async () => {
    renderWithQuery(await RegisterPage({ searchParams: Promise.resolve({ next: '/trips' }) }))

    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login?next=%2Ftrips')
  })

  it('sends a signed-in person to their landing page (spec M2-01c AC-1)', async () => {
    setRequestCookie(SESSION_COOKIE)
    server.use(meHandler().handler)

    expect(await redirectTarget(RegisterPage({ searchParams: Promise.resolve({ next: '/trips' }) }))).toBe('/trips')
  })
})

describe('/register with Google and Facebook (spec M2-02 AC-1)', () => {
  it('shows the Sign up buttons', async () => {
    renderWithQuery(await RegisterPage({ searchParams: Promise.resolve({}) }))

    expect(screen.getByRole('button', { name: 'Sign up with Google' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign up with Facebook' })).toBeInTheDocument()
  })
})
