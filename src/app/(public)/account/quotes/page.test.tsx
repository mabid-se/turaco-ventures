import { screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { myQuotesHandler } from '@/test/handlers/account'
import { customerUser, meHandler, staffUser } from '@/test/handlers/me'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'
import { redirectTarget, SESSION_COOKIE, setRequestCookie } from '@/test/server-request'

import MyQuotesPage, { metadata } from './page'

vi.mock('next/headers', () => import('@/test/server-request'))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => '/account/quotes',
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}))

const props = (page?: string) => ({ searchParams: Promise.resolve(page === undefined ? {} : { page }) })

beforeEach(() => setRequestCookie(SESSION_COOKIE))
afterEach(() => setRequestCookie(''))

describe('/account/quotes (spec M5-02)', () => {
  it('is titled "My quotes"', () => {
    expect(metadata.title).toBe('My quotes | Turaco Ventures')
  })

  it('shows the band with My quotes current and asks for the page in the URL (AC-1, AC-3)', async () => {
    server.use(meHandler(() => HttpResponse.json(customerUser)).handler)
    const quotes = myQuotesHandler()
    server.use(quotes.handler)

    renderWithQuery((await MyQuotesPage(props('2')))!)

    expect(screen.getByRole('heading', { level: 1, name: 'My quotes' })).toBeInTheDocument()
    expect(screen.getByText('Quotations we prepared for you. Open one for the details or the PDF.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'My quotes' })).toHaveAttribute('aria-current', 'page')
    await screen.findByText('1 quotation')
    expect(new URL(quotes.requests[0]!.url).searchParams.get('page')).toBe('2')
  })

  it.each(['0', 'two', '-3'])('reads page "%s" as the first page', async (page) => {
    server.use(meHandler(() => HttpResponse.json(customerUser)).handler)
    const quotes = myQuotesHandler()
    server.use(quotes.handler)

    renderWithQuery((await MyQuotesPage(props(page)))!)

    await screen.findByText('1 quotation')
    expect(new URL(quotes.requests[0]!.url).searchParams.get('page')).toBe('1')
  })

  it('sends staff to their profile', async () => {
    server.use(meHandler(() => HttpResponse.json(staffUser('admin'))).handler)

    expect(await redirectTarget(MyQuotesPage(props()))).toBe('/account/profile')
  })
})
