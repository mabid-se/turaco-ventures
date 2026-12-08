import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import { parseContentList } from '@/lib/content-list'
import { QUOTATION_CHIPS } from '@/lib/quotation-builder'
import { leadQuotationRows, listQuotationsHandler, QUOTATION_ID, quotationRow } from '@/test/handlers/quotations'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import QuotationsList from './QuotationsList'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))

beforeEach(() => window.history.replaceState(null, '', '/admin/quotations'))
afterEach(() => window.history.replaceState(null, '', '/'))

type Answer = (request: Request) => Response | Promise<Response>

const ROWS = [
  ...leadQuotationRows,
  quotationRow({
    id: 'c1d2e3f4-a5b6-4c7d-8e9f-0a1b2c3d4e5f',
    number: 'QT-2026-0011',
    lead: { id: 'lead-2', leadNumber: 'TV 2611.40', name: 'Sana Malik' },
    type: 'hotel',
    status: 'accepted',
    total: 54000,
  }),
]

function showList({ search = '', answer, role = 'admin' }: { search?: string; answer?: Answer; role?: Role } = {}) {
  const list = listQuotationsHandler(answer ?? (() => HttpResponse.json(page(ROWS, { total: 14 }))))
  server.use(list.handler)
  renderWithQuery(
    <QuotationsList initial={parseContentList(new URLSearchParams(search), QUOTATION_CHIPS)} role={role} />,
  )
  return { list }
}

const lastQuery = (requests: Request[]) => requests.map((request) => new URL(request.url).searchParams).at(-1)
const table = () => screen.getByRole('table', { name: 'Quotations' })
const rowOf = (name: string) => within(table()).getByRole('row', { name: new RegExp(name) })

describe('QuotationsList, the list (spec M4-11 AC-1)', () => {
  it('shows the heading, the count, the intro and the columns, newest first as the API sends them', async () => {
    const { list } = showList()

    expect(screen.getByRole('heading', { level: 1, name: 'Quotations' })).toBeInTheDocument()
    expect(await screen.findByText('14 quotations')).toBeInTheDocument()
    expect(
      screen.getByText(/Every quotation, newest first\. A new one starts from a lead's page\./),
    ).toBeInTheDocument()
    await screen.findByRole('row', { name: /QT-2026-0014/ })
    expect(
      within(table())
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Number', 'Lead', 'Type', 'Status', 'Total', 'Valid until', 'Created'])
    expect(lastQuery(list.requests)?.toString()).toBe('page=1&pageSize=20')
  })

  it('shows each row and opens the quotation from its number', async () => {
    showList()

    await screen.findByRole('row', { name: /QT-2026-0014/ })
    const draft = within(rowOf('QT-2026-0014'))
    expect(draft.getByRole('link', { name: 'QT-2026-0014' })).toHaveAttribute(
      'href',
      `/admin/quotations/${QUOTATION_ID}`,
    )
    expect(draft.getByText('Hamza Iqbal')).toBeInTheDocument()
    expect(draft.getByText('TV 2611.58')).toBeInTheDocument()
    expect(draft.getByText('Trip')).toBeInTheDocument()
    expect(draft.getByText('Draft')).toBeInTheDocument()
    expect(draft.getByText('PKR 186,500')).toBeInTheDocument()
    expect(draft.getByText('December 1st, 2026')).toBeInTheDocument()
    expect(draft.getByText('November 24th, 2026')).toBeInTheDocument()
    const accepted = within(rowOf('QT-2026-0011'))
    expect(accepted.getByText('Hotel')).toBeInTheDocument()
    expect(accepted.getByText('Accepted')).toBeInTheDocument()
  })

  it('shows cards below 1024 px, each opening its quotation', async () => {
    showList()

    await screen.findByRole('row', { name: /QT-2026-0012/ })
    const cards = screen.getByRole('list', { name: 'Quotations' })
    expect(within(cards).getByRole('link', { name: /QT-2026-0012/ })).toHaveAttribute(
      'href',
      `/admin/quotations/${leadQuotationRows[1]!.id}`,
    )
  })

  it('tells sales the list holds their own leads only', async () => {
    showList({ role: 'sales' })

    expect(await screen.findByText(/Your quotations for the leads assigned to you, newest first\./)).toBeInTheDocument()
  })

  it.each(['operations', 'accounts'] as const)('marks the list "Read only" for %s', async (role) => {
    showList({ role })

    await screen.findByRole('row', { name: /QT-2026-0014/ })
    expect(screen.getByText('Read only')).toBeInTheDocument()
  })
})

describe('QuotationsList, search, chips and pages (spec M4-11 AC-2)', () => {
  it('asks the API for the URL state and keeps each change in the URL', async () => {
    const { list } = showList({ search: 'q=hamza&status=expired&statusMode=exclude' })

    await screen.findByRole('row', { name: /QT-2026-0014/ })
    expect(lastQuery(list.requests)?.toString()).toBe('page=1&pageSize=20&q=hamza&status=expired&statusMode=exclude')
    expect(screen.getByRole('button', { name: 'Status: not Expired' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Type' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Transport' }))
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))

    await waitFor(() => expect(lastQuery(list.requests)?.getAll('type')).toEqual(['transport']))
    expect(window.location.search).toBe('?q=hamza&status=expired&statusMode=exclude&type=transport')
  })

  it('searches by number or lead name', async () => {
    const { list } = showList()

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search quotations' }), 'QT-2026-0012')

    await waitFor(() => expect(lastQuery(list.requests)?.get('q')).toBe('QT-2026-0012'))
  })

  it('shows the pages with the range and moves to the next page', async () => {
    const { list } = showList({ answer: () => HttpResponse.json(page(ROWS, { total: 34 })) })

    expect(await screen.findByText(/Showing 1 to 20 of 34/)).toBeInTheDocument()
    await userEvent.click(within(screen.getByRole('navigation', { name: 'Pages' })).getByRole('button', { name: /2/ }))

    await waitFor(() => expect(lastQuery(list.requests)?.get('page')).toBe('2'))
    expect(window.location.search).toBe('?page=2')
  })
})

describe('QuotationsList, the states (spec M4-11 UI states, Error behavior)', () => {
  it('shows "No quotations yet" with "Open the leads" for lead roles', async () => {
    showList({ answer: () => HttpResponse.json(page([], { total: 0 })) })

    expect(await screen.findByText('No quotations yet')).toBeInTheDocument()
    expect(
      screen.getByText('A quotation starts from a lead: open the lead and choose "Create quotation".'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open the leads' })).toHaveAttribute('href', '/admin/leads')
  })

  it('leaves "Open the leads" out for operations, who have no lead pages', async () => {
    showList({ role: 'operations', answer: () => HttpResponse.json(page([], { total: 0 })) })

    expect(await screen.findByText('No quotations yet')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Open the leads' })).not.toBeInTheDocument()
  })

  it('shows "No quotations match" and clears the filters', async () => {
    const { list } = showList({ search: 'q=zzz', answer: () => HttpResponse.json(page([], { total: 0 })) })

    expect(await screen.findByText('No quotations match')).toBeInTheDocument()
    expect(screen.getByText('Try another search, or clear the filters.')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Clear filters' }).at(-1)!)

    await waitFor(() => expect(lastQuery(list.requests)?.toString()).toBe('page=1&pageSize=20'))
  })

  it('says the list could not load and tries again', async () => {
    const { list } = showList({ answer: () => HttpResponse.json({}, { status: 500 }) })

    expect(await screen.findByText('We could not load the quotations')).toBeInTheDocument()
    expect(screen.getByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(list.requests.length).toBeGreaterThan(1))
  })
})
