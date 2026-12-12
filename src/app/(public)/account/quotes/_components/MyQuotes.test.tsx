import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { myQuoteRow, myQuotesHandler, quoteRows, serverError } from '@/test/handlers/account'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import MyQuotes from './MyQuotes'

vi.mock('next/navigation', () => ({ useRouter: vi.fn(), usePathname: () => '/account/quotes' }))
const push = vi.fn()
beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ push, replace: vi.fn(), refresh: vi.fn() } as unknown as ReturnType<
    typeof useRouter
  >)
})

const SIX = [
  myQuoteRow(),
  myQuoteRow({ id: 'b2', number: 'QT-2026-0027', type: 'hotel', status: 'accepted', total: 42000 }),
  myQuoteRow({ id: 'b3', number: 'QT-2026-0019', status: 'accepted', travelStartDate: null }),
  myQuoteRow({ id: 'b4', number: 'QT-2026-0012', type: 'transport', status: 'expired' }),
  myQuoteRow({ id: 'b5', number: 'QT-2026-0009', type: 'hotel', status: 'rejected' }),
  myQuoteRow({ id: 'b6', number: 'QT-2026-0004', status: 'accepted' }),
]

describe('MyQuotes (spec M5-02)', () => {
  it('shows the count and a table row per quotation, each opening its page (AC-1, AC-2)', async () => {
    const quotes = myQuotesHandler(() => HttpResponse.json(page(SIX)))
    server.use(quotes.handler)

    renderWithQuery(<MyQuotes page={1} />)

    expect(await screen.findByText('6 quotations, newest first')).toBeInTheDocument()
    const table = screen.getByRole('table', { name: 'Your quotations' })
    const headers = within(table)
      .getAllByRole('columnheader')
      .map((cell) => cell.textContent)
    expect(headers).toEqual(['Number', 'For', 'Status', 'Issued', 'Travel date', 'Valid until', 'Total'])
    const first = within(table).getAllByRole('row')[1]!
    expect(within(first).getByRole('link', { name: 'QT-2026-0031' })).toHaveAttribute(
      'href',
      '/account/quotes/3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f',
    )
    expect(first).toHaveTextContent(
      'QT-2026-0031TripValidDecember 8th, 2026December 24th, 2026December 15th, 2026PKR 98,000',
    )
    expect(within(table).getAllByText('Accepted')).toHaveLength(3)
    expect(within(table).getByText('Declined')).toBeInTheDocument()
    expect(within(table).getByText('Expired')).toBeInTheDocument()
    expect(within(table).getAllByRole('row')[3]).toHaveTextContent('Not set')
    const query = new URL(quotes.requests[0]!.url).searchParams
    expect([query.get('page'), query.get('pageSize')]).toEqual(['1', '20'])
  })

  it('shows each quotation as a card for phones (AC-1)', async () => {
    server.use(myQuotesHandler(() => HttpResponse.json(page(SIX))).handler)

    renderWithQuery(<MyQuotes page={1} />)

    const cards = within(await screen.findByRole('list', { name: 'Your quotations' }))
    const card = cards.getByRole('link', { name: /QT-2026-0027/ })
    expect(card).toHaveAttribute('href', '/account/quotes/b2')
    expect(card).toHaveTextContent('Hotel · travel December 24th, 2026')
    expect(card).toHaveTextContent('Valid until December 15th, 2026')
    expect(card).toHaveTextContent('PKR 42,000')
    expect(cards.getByRole('link', { name: /QT-2026-0019/ })).toHaveTextContent(/^QT-2026-0019AcceptedTrip/)
  })

  it('asks for the page in the URL, shows where it is and moves pages through the URL (AC-3)', async () => {
    const quotes = myQuotesHandler(() => HttpResponse.json(page(quoteRows(6), { page: 2, pageSize: 20, total: 26 })))
    server.use(quotes.handler)

    renderWithQuery(<MyQuotes page={2} />)

    expect(await screen.findByText('Showing 21 to 26 of 26')).toBeInTheDocument()
    expect(new URL(quotes.requests[0]!.url).searchParams.get('page')).toBe('2')
    await userEvent.click(screen.getByRole('button', { name: 'Page 1' }))
    expect(push).toHaveBeenCalledWith('/account/quotes?page=1')
  })

  it('shows no pages when every quotation fits on one (AC-3)', async () => {
    server.use(myQuotesHandler(() => HttpResponse.json(page(SIX))).handler)

    renderWithQuery(<MyQuotes page={1} />)

    await screen.findByText('6 quotations, newest first')
    expect(screen.queryByRole('navigation', { name: 'Pages' })).not.toBeInTheDocument()
  })

  it('says "1 quotation" for one', async () => {
    server.use(myQuotesHandler().handler)

    renderWithQuery(<MyQuotes page={1} />)

    expect(await screen.findByText('1 quotation')).toBeInTheDocument()
  })

  it('offers a quote request when there are none yet (AC-9)', async () => {
    server.use(myQuotesHandler(() => HttpResponse.json(page([]))).handler)

    renderWithQuery(<MyQuotes page={1} />)

    expect(await screen.findByRole('heading', { name: 'No quotes yet' })).toBeInTheDocument()
    expect(screen.getByText('When we prepare a quotation for you, it shows up here.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Get a quote' })).toBeInTheDocument()
  })

  it('shows skeleton rows while loading, then an error with Try again that asks again (AC-9)', async () => {
    let fail = true
    server.use(myQuotesHandler(() => (fail ? serverError() : HttpResponse.json(page(SIX)))).handler)

    renderWithQuery(<MyQuotes page={1} />)

    expect(screen.getByRole('status', { name: 'Loading your quotes' })).toBeInTheDocument()
    expect(await screen.findByText('We could not load your quotes')).toBeInTheDocument()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('6 quotations, newest first')).toBeInTheDocument()
  })
})
