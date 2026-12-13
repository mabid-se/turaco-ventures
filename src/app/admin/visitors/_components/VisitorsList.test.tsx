import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { parseVisitFilters } from '@/lib/visits'
import { page } from '@/test/handlers/staff'
import { botVisit, guestVisit, registeredVisit, visitsHandler } from '@/test/handlers/visits'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import VisitorsList from './VisitorsList'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))
beforeEach(() => window.history.replaceState(null, '', '/admin/visitors'))
afterEach(() => window.history.replaceState(null, '', '/'))

type Answer = (request: Request) => Response | Promise<Response>

function showList({ search = '', answer }: { search?: string; answer?: Answer } = {}) {
  const list = visitsHandler(answer)
  server.use(list.handler)
  renderWithQuery(<VisitorsList initial={parseVisitFilters(new URLSearchParams(search))} today="2026-12-13" />)
  return { list }
}
const lastQuery = (requests: Request[]) => new URL(requests.at(-1)!.url).searchParams.toString()
const table = () => screen.getByRole('table', { name: 'Visits' })

describe('VisitorsList (spec M7-08 AC-2, AC-4)', () => {
  it('shows the title, the intro and one row per visit, newest first', async () => {
    showList()

    expect(screen.getByRole('heading', { level: 1, name: 'Visitors' })).toBeInTheDocument()
    expect(screen.getByText('Newest first. Locations are approximate.')).toBeInTheDocument()
    await screen.findByRole('row', { name: /Amna Siddiqui/ })
    expect(
      within(table())
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent),
    ).toEqual(['Started', 'Visitor', 'Location', 'IP', 'First page', 'Came from'])

    const amna = within(screen.getByRole('row', { name: /Amna Siddiqui/ }))
    expect(amna.getByText('December 12th, 2026')).toBeInTheDocument()
    expect(amna.getByText('7:20 PM')).toBeInTheDocument()
    expect(amna.getByText('amna.siddiqui@example.com')).toBeInTheDocument()
    expect(amna.getByText('Islamabad, Pakistan')).toBeInTheDocument()
    expect(amna.getByText('39.32.0.1')).toBeInTheDocument()
    expect(amna.getByText('/trips/hunza-valley')).toBeInTheDocument()
    expect(amna.getByText('winter-hunza')).toBeInTheDocument()
    expect(amna.getByText('facebook · paid')).toBeInTheDocument()

    const guest = within(screen.getByRole('row', { name: /Guest/ }))
    expect(guest.getByText('Unknown')).toBeInTheDocument()
    expect(guest.getByText('google.com')).toBeInTheDocument()
  })

  it('shows the visits as cards below 1024 px', async () => {
    showList()
    await screen.findByRole('row', { name: /Amna Siddiqui/ })

    const cards = screen.getByRole('list', { name: 'Visits' })
    expect(within(cards).getAllByRole('listitem')).toHaveLength(2)
    expect(within(cards).getByText(/December 12th, 2026, 7:20 PM/)).toBeInTheDocument()
  })

  it('credits DB-IP for the locations (AC-4)', async () => {
    showList()
    // Wait for the list's request, so it cannot reach the next test's handler on a slow machine.
    await screen.findByRole('row', { name: /Amna Siddiqui/ })

    expect(screen.getByRole('link', { name: 'IP Geolocation by DB-IP' })).toHaveAttribute('href', 'https://db-ip.com')
  })
})

describe('VisitorsList filters (spec M7-08 AC-3)', () => {
  it('starts from the filters and page in the URL', async () => {
    const { list } = showList({ search: 'visitor=registered&city=Lahore&from=2026-12-01&page=2' })

    await waitFor(() => expect(list.requests).toHaveLength(1))
    expect(lastQuery(list.requests)).toBe('page=2&pageSize=20&from=2026-12-01&visitor=registered&city=Lahore')
  })

  it('filters guests or registered visitors, and keeps it in the URL', async () => {
    const { list } = showList()
    await screen.findByRole('row', { name: /Amna Siddiqui/ })

    await userEvent.click(screen.getByRole('button', { name: 'Guests' }))

    await waitFor(() => expect(lastQuery(list.requests)).toBe('page=1&pageSize=20&visitor=guest'))
    expect(window.location.search).toBe('?visitor=guest')
    expect(screen.getByRole('button', { name: 'Guests' })).toHaveAttribute('aria-pressed', 'true')
  })

  it.each([
    ['Country', 'PK', 'country=PK'],
    ['City', 'Lahore', 'city=Lahore'],
    ['Campaign', 'winter-hunza', 'campaign=winter-hunza'],
    ['IP', '39.32.0.1', 'ip=39.32.0.1'],
    ['Name or email', 'amna', 'q=amna'],
  ])('filters by %s', async (label, text, query) => {
    const { list } = showList()
    await screen.findByRole('row', { name: /Amna Siddiqui/ })

    await userEvent.type(screen.getByRole('searchbox', { name: label }), `${text}{Enter}`)

    await waitFor(() => expect(lastQuery(list.requests)).toBe(`page=1&pageSize=20&${query}`))
  })

  it('shows bot visits with a Bot badge only when asked', async () => {
    const { list } = showList({
      answer: (request) => {
        const bots = new URL(request.url).searchParams.get('includeBots') === 'true'
        return HttpResponse.json(page(bots ? [registeredVisit(), botVisit] : [registeredVisit()]))
      },
    })
    await screen.findByRole('row', { name: /Amna Siddiqui/ })
    expect(screen.queryByText('Bot')).toBeNull()

    await userEvent.click(screen.getByRole('checkbox', { name: 'Show bots' }))

    await waitFor(() => expect(lastQuery(list.requests)).toBe('page=1&pageSize=20&includeBots=true'))
    const bot = await screen.findByRole('row', { name: /66\.249\.66\.1/ })
    expect(within(bot).getByText('Bot')).toBeInTheDocument()
    expect(window.location.search).toBe('?bots=true')
  })

  it('shows the pages with the total', async () => {
    showList({ answer: () => HttpResponse.json(page([registeredVisit(), guestVisit], { total: 45 })) })

    expect(await screen.findByText('Showing 1 to 20 of 45')).toBeInTheDocument()
  })
})

describe('VisitorsList states (spec M7-08 AC-5, Error behavior)', () => {
  it('says there are no visits yet', async () => {
    showList({ answer: () => HttpResponse.json(page([])) })

    expect(await screen.findByText('No visits yet')).toBeInTheDocument()
    expect(screen.getByText('Visits show here once people open the website.')).toBeInTheDocument()
  })

  it('says no visits match the filters, and clears them', async () => {
    const { list } = showList({ search: 'city=Gilgit', answer: () => HttpResponse.json(page([])) })

    expect(await screen.findByText('No visits match')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Clear filters' }).at(-1)!)

    await waitFor(() => expect(lastQuery(list.requests)).toBe('page=1&pageSize=20'))
    expect(window.location.search).toBe('')
  })

  it('offers Try again when the visits do not load', async () => {
    let fail = true
    showList({
      answer: () =>
        fail
          ? HttpResponse.json({ statusCode: 500, message: 'Boom', errors: [] }, { status: 500 })
          : HttpResponse.json(page([registeredVisit()])),
    })

    expect(await screen.findByText('We could not load the visits')).toBeInTheDocument()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('row', { name: /Amna Siddiqui/ })).toBeInTheDocument()
  })

  it("shows the API's message when a filter is wrong", async () => {
    showList({
      search: 'ip=999',
      answer: () =>
        HttpResponse.json({ statusCode: 400, message: 'ip must be an ip address', errors: [] }, { status: 400 }),
    })

    expect(await screen.findByText('Check the filters')).toBeInTheDocument()
    expect(screen.getByText('ip must be an ip address')).toBeInTheDocument()
  })
})
