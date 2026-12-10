import { screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { tripListHandler } from '@/test/handlers/admin-trips'
import { meHandler, staffUser } from '@/test/handlers/me'
import { adminReview, adminReviewsHandler } from '@/test/handlers/reviews'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'

import ReviewsPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

const open = (search: Record<string, string | string[]> = {}) => ReviewsPage({ searchParams: Promise.resolve(search) })
const signInAs = (role: Parameters<typeof staffUser>[0]) =>
  server.use(meHandler(() => HttpResponse.json(staffUser(role))).handler)
beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/admin/reviews (spec M5-08 AC-1, AC-3)', () => {
  it('is titled Reviews', () => {
    expect(metadata.title).toBe('Reviews | Turaco Ventures')
  })

  it('reads the chips and page from the URL, and opens the sheet for ?id=', async () => {
    signInAs('sales')
    const list = adminReviewsHandler()
    server.use(list.handler, tripListHandler().handler)

    renderWithQuery(await open({ status: ['pending', 'lost'], page: '2', id: adminReview().id }))

    await waitFor(() => expect(list.requests.length).toBeGreaterThan(1))
    const query = list.requests
      .map((request) => new URL(request.url).searchParams)
      .find((q) => q.get('pageSize') === '20')
    expect(query?.toString()).toBe('page=2&pageSize=20&status=pending')
    expect(await screen.findByRole('dialog', { name: /^Review/ })).toBeInTheDocument()
  })

  it('sends accounts to /403', async () => {
    signInAs('accounts')

    expect(await redirectTarget(open())).toBe('/403')
  })
})
