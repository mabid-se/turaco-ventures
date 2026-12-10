import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import { parseContentList } from '@/lib/content-list'
import { ADMIN_REVIEW_CHIPS } from '@/lib/review'
import { tripListHandler } from '@/test/handlers/admin-trips'
import { adminReview, adminReviewsHandler, featuredReview } from '@/test/handlers/reviews'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import ReviewsList from './ReviewsList'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))
beforeEach(() => window.history.replaceState(null, '', '/admin/reviews'))
afterEach(() => window.history.replaceState(null, '', '/'))

type Answer = (request: Request) => Response | Promise<Response>
const answerWith =
  (rows = [adminReview(), featuredReview], total = rows.length): Answer =>
  (request) => {
    if (new URL(request.url).searchParams.get('pageSize') === '1') {
      return HttpResponse.json(page([], { pageSize: 1, total: 3 }))
    }
    return HttpResponse.json(page(rows, { total }))
  }

function showList({ search = '', answer = answerWith(), role = 'admin' as Role, openId = null as string | null } = {}) {
  const list = adminReviewsHandler(answer)
  server.use(list.handler, tripListHandler().handler)
  renderWithQuery(
    <ReviewsList
      initial={parseContentList(new URLSearchParams(search), ADMIN_REVIEW_CHIPS)}
      role={role}
      openId={openId}
    />,
  )
  return { list }
}
const listQueries = (requests: Request[]) =>
  requests.map((request) => new URL(request.url).searchParams).filter((query) => query.get('pageSize') !== '1')
const table = () => screen.getByRole('table', { name: 'Reviews' })

describe('ReviewsList (spec M5-08 AC-2)', () => {
  it('shows the title, the waiting count, the intro and the columns', async () => {
    const { list } = showList()

    expect(screen.getByRole('heading', { level: 1, name: 'Reviews' })).toBeInTheDocument()
    expect(await screen.findByText('3 waiting')).toBeInTheDocument()
    expect(
      screen.getByText(
        /newest first\. Only published reviews show on the website; featured ones also show on the home page\./,
      ),
    ).toBeInTheDocument()
    await screen.findByRole('row', { name: /Amna Siddiqui/ })
    expect(
      within(table())
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Received', 'Customer', 'Rating', 'Review', 'Status'])
    expect(listQueries(list.requests).at(-1)?.toString()).toBe('page=1&pageSize=20')
  })

  it('shows each row: when, who, stars, review and status with Featured', async () => {
    showList()

    const amna = within(await screen.findByRole('row', { name: /Amna Siddiqui/ }))
    expect(amna.getByText('December 8th, 2026')).toBeInTheDocument()
    expect(amna.getByText('7:20 PM')).toBeInTheDocument()
    expect(amna.getByText('amna@example.com')).toBeInTheDocument()
    expect(amna.getByRole('img', { name: '5 out of 5 stars' })).toBeInTheDocument()
    expect(amna.getByText('Hunza & Attabad Lake in winter')).toBeInTheDocument()
    expect(amna.getByText('Pending')).toBeInTheDocument()
    const bilal = within(screen.getByRole('row', { name: /Bilal Ahmed/ }))
    expect(bilal.getByText('General review')).toBeInTheDocument()
    expect(bilal.getByText('Featured')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Reviews' })).toBeInTheDocument()
  })

  it('opens a row in the sheet with its id in the URL (AC-4)', async () => {
    showList()

    await screen.findByRole('row', { name: /Amna Siddiqui/ })
    await userEvent.click(within(table()).getByRole('button', { name: 'Amna Siddiqui' }))

    expect(await screen.findByRole('dialog', { name: /^Review/ })).toBeInTheDocument()
    expect(window.location.search).toBe(`?id=${adminReview().id}`)
  })

  it('says "Review not found" for an id that is not on the page (spec M5-08 API contract)', async () => {
    showList({ openId: 'gone' })

    expect(await within(await screen.findByRole('dialog')).findByText('Review not found')).toBeInTheDocument()
  })

  it('marks the title "Read only" for operations (AC-8)', async () => {
    showList({ role: 'operations' })

    await screen.findByRole('row', { name: /Amna Siddiqui/ })
    expect(within(screen.getByRole('heading', { level: 1 })).getByText('Read only')).toBeInTheDocument()
  })
})

describe('ReviewsList, chips and pages (spec M5-08 AC-3)', () => {
  it('asks for the URL state, a Featured chip as one flag, and keeps changes in the URL', async () => {
    const { list } = showList({ search: 'status=rejected&statusMode=exclude&featured=true' })

    await screen.findByRole('row', { name: /Amna Siddiqui/ })
    expect(listQueries(list.requests).at(-1)?.toString()).toBe(
      'page=1&pageSize=20&status=rejected&statusMode=exclude&featured=true',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Trip' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Naran, Kaghan & Babusar Top' }))
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(listQueries(list.requests).at(-1)?.getAll('tripId')).toHaveLength(1))
    expect(window.location.search).toMatch(/^\?status=rejected&statusMode=exclude&tripId=[\w-]+&featured=true$/)
  })

  it('shows the pages with the range', async () => {
    showList({ answer: answerWith([adminReview(), featuredReview], 7) })

    expect(await screen.findByText(/Showing 1 to 7 of 7/)).toBeInTheDocument()
  })
})

describe('ReviewsList, the states (spec M5-08 AC-9)', () => {
  it('says where reviews come from when there are none', async () => {
    showList({ answer: answerWith([], 0) })

    expect(await screen.findByText('No reviews yet')).toBeInTheDocument()
    expect(
      screen.getByText('Customers write them from My reviews or a trip page. New ones wait here for a check.'),
    ).toBeInTheDocument()
  })

  it('shows "No reviews match" and clears the filters', async () => {
    const { list } = showList({ search: 'status=published', answer: answerWith([], 0) })

    expect(await screen.findByText('No reviews match')).toBeInTheDocument()
    expect(screen.getByText('Try other filters, or clear them.')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Clear filters' }).at(-1)!)
    await waitFor(() => expect(listQueries(list.requests).at(-1)?.toString()).toBe('page=1&pageSize=20'))
  })

  it('says the list could not load and tries again', async () => {
    const { list } = showList({ answer: () => HttpResponse.json({}, { status: 500 }) })

    expect(await screen.findByText('We could not load the reviews')).toBeInTheDocument()
    const before = list.requests.length
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await waitFor(() => expect(list.requests.length).toBeGreaterThan(before))
  })
})
