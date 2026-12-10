import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { customerUser, meHandler, sessionMeHandler, staffUser } from '@/test/handlers/me'
import { sessionHandler } from '@/test/handlers/auth'
import { myReviewsHandler } from '@/test/handlers/reviews'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'

import MyReviewsPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/account/reviews',
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}))

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/account/reviews (spec M5-07 AC-1)', () => {
  it('is titled "My reviews"', () => {
    expect(metadata.title).toBe('My reviews | Turaco Ventures')
  })

  it('shows the band with "Write a review" and My reviews current', async () => {
    server.use(
      meHandler(() => HttpResponse.json(customerUser)).handler,
      sessionHandler(true).handler,
      sessionMeHandler(() => HttpResponse.json(customerUser)).handler,
      myReviewsHandler().handler,
    )

    renderWithQuery((await MyReviewsPage())!)

    expect(screen.getByRole('heading', { level: 1, name: 'My reviews' })).toBeInTheDocument()
    expect(
      screen.getByText('Tell other travellers how it went. Reviews show on the website once we have read them.'),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Write a review' })[0]).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'My reviews' })).toHaveAttribute('aria-current', 'page')
    expect(await screen.findByRole('list', { name: 'Your reviews' })).toBeInTheDocument()
  })

  it('sends staff to their profile', async () => {
    server.use(meHandler(() => HttpResponse.json(staffUser('sales'))).handler)

    expect(await redirectTarget(MyReviewsPage())).toBe('/account/profile')
  })
})
