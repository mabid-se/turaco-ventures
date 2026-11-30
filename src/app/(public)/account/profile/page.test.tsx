import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { customerUser, meHandler, meUnauthorized } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'
import ProfilePage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}))

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/account/profile (spec M2-07 AC-1)', () => {
  it('is titled "Your profile"', () => {
    expect(metadata.title).toBe('Your profile | Turaco Ventures')
  })

  it('shows the signed-in person their profile', async () => {
    server.use(meHandler(() => HttpResponse.json(customerUser)).handler)

    renderWithQuery((await ProfilePage())!)

    expect(screen.getByRole('heading', { level: 1, name: 'Amna Siddiqui' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Your details' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Password' })).toBeInTheDocument()
  })

  it('sends a signed-out visitor to sign in', async () => {
    server.use(meHandler(meUnauthorized).handler)

    expect(await redirectTarget(ProfilePage())).toMatch(/^\/login/)
  })
})
