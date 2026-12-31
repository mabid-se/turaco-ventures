import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import { parseContentList } from '@/lib/content-list'
import { TRIP_RUN_CHIPS } from '@/lib/trip-runs'
import { page } from '@/test/handlers/staff'
import { KAMRAN, staffOptionsHandler, tripRunListHandler, tripRunRows } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import TripRunsList from './TripRunsList'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))

beforeEach(() => window.history.replaceState(null, '', '/admin/trip-runs'))
afterEach(() => window.history.replaceState(null, '', '/'))

type Answer = (request: Request) => Response | Promise<Response>

function showList({
  search = '',
  answer,
  role = 'operations',
}: { search?: string; answer?: Answer; role?: Role } = {}) {
  const list = tripRunListHandler(answer)
  server.use(list.handler, staffOptionsHandler().handler)
  const initial = parseContentList(new URLSearchParams(search), TRIP_RUN_CHIPS, { range: true })
  renderWithQuery(<TripRunsList initial={initial} role={role} today="2026-12-10" />)
  return list
}

const lastQuery = (requests: Request[]) => requests.map((request) => new URL(request.url).searchParams).at(-1)
const table = () => screen.getByRole('table', { name: 'Trip runs' })
const rowOf = (name: string) => within(table()).getByRole('row', { name: new RegExp(name) })

describe('TripRunsList, the list (spec M6-01 AC-2)', () => {
  it('says the search finds numbers too (M9-02 AC-9)', () => {
    showList()

    expect(screen.getByRole('searchbox')).toHaveAttribute('placeholder', 'Number, title or customer')
  })

  it('shows the heading, the count and the columns, latest start first as the API sends them', async () => {
    const list = showList()

    expect(screen.getByRole('heading', { level: 1, name: 'Trip runs' })).toBeInTheDocument()
    expect(await screen.findByText('4 trip runs')).toBeInTheDocument()
    await screen.findByRole('row', { name: /Malam Jabba/ })
    expect(
      within(table())
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Trip run', 'Customer or group', 'Dates', 'People', 'Staff', 'Status', 'Started from'])
    expect(lastQuery(list.requests)?.toString()).toBe('page=1&pageSize=20')
  })

  it('shows each row with where it started, and opens the run from its title', async () => {
    showList()

    await screen.findByRole('row', { name: /Hunza and Skardu/ })
    const ongoing = within(rowOf('Hunza and Skardu family trip'))
    expect(ongoing.getByRole('link', { name: 'Hunza and Skardu family trip' })).toHaveAttribute(
      'href',
      '/admin/trip-runs/TR-2026-0004',
    )
    expect(ongoing.getByText('TR-2026-0004')).toBeInTheDocument()
    expect(ongoing.getByText('December 6th to 11th, 2026')).toBeInTheDocument()
    expect(ongoing.getByText('Ongoing')).toHaveAttribute('data-tone', 'warning')
    expect(ongoing.getByText('QT-2026-0031')).toBeInTheDocument()
    expect(within(rowOf('Hunza & Attabad')).getByText('Departure, December 24th, 2026')).toBeInTheDocument()
    expect(within(rowOf('Malam Jabba')).getByText('From scratch')).toBeInTheDocument()
    expect(within(rowOf('Malam Jabba')).getByText('22')).toBeInTheDocument()
  })

  it('shows cards below 1024 px, each one link to its run', async () => {
    showList()

    const cards = screen.getByRole('list', { name: 'Trip runs' })
    const card = await within(cards).findByRole('link', { name: /Malam Jabba team retreat/ })
    expect(card).toHaveAttribute('href', '/admin/trip-runs/TR-2026-0003')
    expect(card).toHaveTextContent('Systems Ltd, HR team · 22 people')
    expect(card).toHaveTextContent('January 15th to 17th, 2027 · from scratch')
  })
})

describe('TripRunsList, search and filters (spec M6-01 AC-3)', () => {
  it('sends the search, back to page 1, and keeps it in the URL', async () => {
    const list = showList({ search: 'page=2' })

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search trip runs' }), 'Hunza')

    await waitFor(() => expect(lastQuery(list.requests)?.get('q')).toBe('Hunza'))
    expect(lastQuery(list.requests)?.get('page')).toBe('1')
    expect(window.location.search).toBe('?q=Hunza')
  })

  it('excludes the picked statuses', async () => {
    const list = showList()

    await userEvent.click(screen.getByRole('button', { name: /^Status/ }))
    await userEvent.click(await screen.findByRole('option', { name: 'Cancelled' }))
    await userEvent.click(screen.getByRole('button', { name: 'Exclude' }))

    await waitFor(() => expect(lastQuery(list.requests)?.get('statusMode')).toBe('exclude'))
    expect(lastQuery(list.requests)?.getAll('status')).toEqual(['cancelled'])
    expect(window.location.search).toBe('?status=cancelled&statusMode=exclude')
  })

  it('filters by the start date, from a preset or the URL', async () => {
    const list = showList({ search: 'status=planned&from=2026-12-10' })

    expect(screen.getByRole('button', { name: /^Start date/ })).toHaveTextContent(
      'Start date: from December 10th, 2026',
    )
    await waitFor(() => expect(lastQuery(list.requests)?.get('from')).toBe('2026-12-10'))

    await userEvent.click(screen.getByRole('button', { name: /^Start date/ }))
    await userEvent.click(await screen.findByRole('button', { name: 'This month' }))

    await waitFor(() => expect(lastQuery(list.requests)?.get('to')).toBe('2026-12-31'))
    expect(lastQuery(list.requests)?.get('from')).toBe('2026-12-01')
    expect(window.location.search).toBe('?status=planned&from=2026-12-01&to=2026-12-31')
  })

  it('clears every filter', async () => {
    const list = showList({ search: 'q=Swat&status=planned&from=2026-12-10' })

    await userEvent.click(await screen.findByRole('button', { name: 'Clear filters' }))

    await waitFor(() => expect(lastQuery(list.requests)?.toString()).toBe('page=1&pageSize=20'))
    expect(window.location.search).toBe('')
  })
})

describe('TripRunsList, states (spec M6-01 Error behavior)', () => {
  it('says no run matches the filters', async () => {
    showList({ search: 'q=Swat', answer: () => HttpResponse.json(page([])) })

    expect(await screen.findByRole('heading', { name: 'No trip runs match' })).toBeInTheDocument()
  })

  it('offers New trip run when there are none yet, to a writer', async () => {
    showList({ answer: () => HttpResponse.json(page([])) })

    expect(await screen.findByRole('heading', { name: 'No trip runs yet' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'New trip run' })).toHaveLength(2)
  })

  it('shows the error with Try again', async () => {
    let failing = true
    showList({
      answer: () => (failing ? new HttpResponse(null, { status: 500 }) : HttpResponse.json(page(tripRunRows))),
    })

    expect(await screen.findByText('We could not load the trip runs')).toBeInTheDocument()
    expect(screen.getByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
    failing = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('row', { name: /Malam Jabba/ })).toBeInTheDocument()
  })
})

describe('TripRunsList, who writes (spec M6-01 AC-11)', () => {
  it.each(['super_admin', 'operations'] as const)('offers New trip run to %s', async (role) => {
    showList({ role })

    expect(screen.getByRole('link', { name: 'New trip run' })).toHaveAttribute('href', '/admin/trip-runs/new')
    expect(screen.queryByText('Read only')).not.toBeInTheDocument()
  })

  it.each(['admin', 'sales', 'accounts'] as const)('shows %s a read-only list', async (role) => {
    showList({ role, answer: () => HttpResponse.json(page([])) })

    expect(screen.getByText('Read only')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'No trip runs yet' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'New trip run' })).not.toBeInTheDocument()
  })
})

describe('TripRunsList, the staff on each run (spec M6-09 AC-6)', () => {
  it('shows up to three people and "+N", named for screen readers, or Nobody', async () => {
    showList()

    await screen.findByRole('row', { name: /Malam Jabba/ })
    const winter = within(rowOf('Hunza & Attabad'))
    expect(winter.getByText('Staff: Danish Butt, Kamran Shah, Nadia Hussain, Usman Tariq')).toBeInTheDocument()
    expect(winter.getByText('+1')).toBeInTheDocument()
    expect(within(rowOf('Hunza and Skardu')).getByText(/Sara Malik \(inactive\)/)).toBeInTheDocument()
    expect(within(rowOf('Malam Jabba')).getByText('Nobody')).toBeInTheDocument()
  })

  it('puts the staff on each card too', async () => {
    showList()

    const cards = screen.getByRole('list', { name: 'Trip runs' })
    expect(await within(cards).findByRole('link', { name: /Skardu & Shangrila/ })).toHaveTextContent(
      'Staff: Kamran Shah',
    )
    expect(within(cards).getByRole('link', { name: /Malam Jabba/ })).toHaveTextContent('Nobody')
  })
})

describe('TripRunsList, the Staff chip (spec M6-09 AC-7)', () => {
  it('offers operations Me and Nobody, and keeps them in the URL', async () => {
    const list = showList()

    await userEvent.click(screen.getByRole('button', { name: /^Staff/ }))
    await userEvent.click(await screen.findByRole('option', { name: 'Me' }))
    await userEvent.click(screen.getByRole('option', { name: 'Nobody' }))

    await waitFor(() => expect(lastQuery(list.requests)?.getAll('staff')).toEqual(['me', 'none']))
    expect(window.location.search).toBe('?staff=me&staff=none')
  })

  it.each(['super_admin', 'admin', 'accounts'] as const)('offers %s the people, without Me (Q2 B)', async (role) => {
    const list = showList({ role })

    await userEvent.click(screen.getByRole('button', { name: /^Staff/ }))
    await userEvent.click(await screen.findByRole('option', { name: 'Kamran Shah' }))

    expect(screen.queryByRole('option', { name: 'Me' })).not.toBeInTheDocument()
    await waitFor(() => expect(lastQuery(list.requests)?.getAll('staff')).toEqual([KAMRAN.id]))
  })

  it('reads the staff filter from the URL', async () => {
    const list = showList({ search: 'staff=none&staffMode=exclude' })

    await waitFor(() => expect(lastQuery(list.requests)?.get('staffMode')).toBe('exclude'))
    expect(lastQuery(list.requests)?.getAll('staff')).toEqual(['none'])
  })
})
