import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { meHandler } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import ForgotPasswordPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))

afterEach(() => setRequestCookie(''))

describe('/forgot-password page (spec M2-01 AC-1, AC-7)', () => {
  it('exports noindex metadata with a title', () => {
    expect(metadata.title).toBe('Forgot your password? | Turaco Ventures')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('shows the form when signed out', async () => {
    renderWithQuery(await ForgotPasswordPage({ searchParams: Promise.resolve({}) }))

    expect(screen.getByRole('heading', { level: 1, name: 'Forgot your password?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send reset link' })).toBeInTheDocument()
  })

  it('sends a signed-in staff member to /admin (spec M2-01c AC-1)', async () => {
    setRequestCookie(SESSION_COOKIE)
    server.use(meHandler().handler)

    expect(await redirectTarget(ForgotPasswordPage({ searchParams: Promise.resolve({}) }))).toBe('/admin')
  })
})
