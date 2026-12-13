import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { NO_REFUSED_FILTERS, type RefusedFilters } from '@/lib/ip-blocks'
import { refusedRequest, refusedRequestsHandler } from '@/test/handlers/ip-blocks'
import { page } from '@/test/handlers/staff'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import RefusedList from './RefusedList'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))

type Answer = (request: Request) => Response | Promise<Response>

/** The list as the view drives it: the filters live in state here, in the URL there. */
const Harness = ({ initial, onBlock }: { initial: RefusedFilters; onBlock: (ip: string) => void }) => {
  const [filters, setFilters] = useState(initial)
  return <RefusedList filters={filters} today="2026-12-13" onChange={setFilters} onBlock={onBlock} />
}

function showList({ initial = NO_REFUSED_FILTERS, answer }: { initial?: RefusedFilters; answer?: Answer } = {}) {
  const list = refusedRequestsHandler(answer)
  server.use(list.handler)
  const onBlock = vi.fn()
  renderWithQuery(<Harness initial={initial} onBlock={onBlock} />)
  return { list, onBlock }
}
const lastQuery = (requests: Request[]) => new URL(requests.at(-1)!.url).searchParams.toString()
const quoteRow = () => screen.findByRole('row', { name: /quote-requests/ })

describe('RefusedList (spec M7-09 AC-4)', () => {
  it('shows one row per refused request with its columns', async () => {
    showList()

    const quote = within(await quoteRow())
    expect(
      within(screen.getByRole('table', { name: 'Refused requests' }))
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent),
    ).toEqual(['Time', 'IP', 'Location', 'Request', 'Reason', 'Actions'])
    expect(quote.getByText('December 13th, 2026')).toBeInTheDocument()
    expect(quote.getByText('1:55 PM')).toBeInTheDocument()
    expect(quote.getByText('203.0.113.50')).toBeInTheDocument()
    expect(quote.getByText('Islamabad, Pakistan')).toBeInTheDocument()
    expect(quote.getByText('POST /api/v1/public/quote-requests')).toBeInTheDocument()
    expect(quote.getByText('Too many requests')).toBeInTheDocument()

    const unknown = within(screen.getByRole('row', { name: /contact/ }))
    expect(unknown.getAllByText('Unknown')).toHaveLength(2)
    expect(unknown.getByText('Failed spam check')).toBeInTheDocument()
  })

  it('names each refusal reason in plain words', async () => {
    showList({ answer: () => HttpResponse.json(page([refusedRequest({ reason: 'auth_rate_limit' })])) })

    expect(within(await quoteRow()).getByText('Too many sign-in attempts')).toBeInTheDocument()
  })

  it('shows the refused requests as cards below 1024 px', async () => {
    showList()
    await quoteRow()

    const cards = screen.getByRole('list', { name: 'Refused requests' })
    expect(within(cards).getAllByRole('listitem')).toHaveLength(2)
    expect(within(cards).getByText(/December 13th, 2026, 1:55 PM/)).toBeInTheDocument()
  })

  it('credits DB-IP for the locations', async () => {
    showList()
    // Wait for the list's request, so it cannot reach the next test's handler on a slow machine.
    await quoteRow()

    expect(screen.getByRole('link', { name: 'IP Geolocation by DB-IP' })).toHaveAttribute('href', 'https://db-ip.com')
  })

  it('asks to block the IP of a row (AC-5)', async () => {
    const { onBlock } = showList()

    await userEvent.click(within(await quoteRow()).getByRole('button', { name: 'Block this IP' }))

    expect(onBlock).toHaveBeenCalledWith('203.0.113.50')
  })

  it('starts from the dates, and filters by reason and IP, back on page 1', async () => {
    const { list } = showList({ initial: { ...NO_REFUSED_FILTERS, from: '2026-12-01', to: '2026-12-13', page: 2 } })
    await quoteRow()
    expect(lastQuery(list.requests)).toBe('page=2&pageSize=20&from=2026-12-01&to=2026-12-13')

    await userEvent.click(screen.getByRole('button', { name: 'Failed spam check' }))
    await waitFor(() =>
      expect(lastQuery(list.requests)).toBe('page=1&pageSize=20&from=2026-12-01&to=2026-12-13&reason=turnstile'),
    )
    await userEvent.type(screen.getByRole('searchbox', { name: 'IP' }), '203.0.113.50{Enter}')
    await waitFor(() =>
      expect(lastQuery(list.requests)).toBe(
        'page=1&pageSize=20&from=2026-12-01&to=2026-12-13&ip=203.0.113.50&reason=turnstile',
      ),
    )
  })
})

describe('RefusedList states (spec M7-09 AC-8)', () => {
  it('says when nothing has been refused yet', async () => {
    showList({ answer: () => HttpResponse.json(page([])) })

    expect(await screen.findByText('No refused requests')).toBeInTheDocument()
    expect(screen.getByText('Requests show here when our server turns one away.')).toBeInTheDocument()
  })

  it('says when no refused request matches, and clears the filters', async () => {
    const { list } = showList({
      initial: { ...NO_REFUSED_FILTERS, reason: 'turnstile' },
      answer: () => HttpResponse.json(page([])),
    })

    expect(await screen.findByText('Nothing matches')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Clear filters' }).at(-1)!)
    await waitFor(() => expect(lastQuery(list.requests)).toBe('page=1&pageSize=20'))
  })

  it('offers Try again when the list fails', async () => {
    let calls = 0
    showList({
      answer: () => {
        calls += 1
        return calls === 1 ? apiError(500, 'Boom') : HttpResponse.json(page([refusedRequest()]))
      },
    })

    expect(await screen.findByText('We could not load this list')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await quoteRow()).toBeInTheDocument()
  })

  it("shows the API's message when a filter is refused", async () => {
    showList({ answer: () => apiError(400, 'to must not be before from') })

    expect(await screen.findByText('Check the filters')).toBeInTheDocument()
    expect(screen.getByText('to must not be before from')).toBeInTheDocument()
  })
})
