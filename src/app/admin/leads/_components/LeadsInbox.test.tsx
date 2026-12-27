import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { parseLeadInbox } from '@/lib/lead-inbox'
import { NARAN_TRIP, tripListHandler } from '@/test/handlers/admin-trips'
import { staffOptionsHandler } from '@/test/handlers/lead-detail'
import { leadItem, leadList, leadsHandler, newestLeads } from '@/test/handlers/leads'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import LeadsInbox from './LeadsInbox'
import { axeViolations } from '@/test/axe'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const push = vi.fn()
const replace = vi.fn()

beforeEach(() => {
  push.mockReset()
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ push, replace } as unknown as ReturnType<typeof useRouter>)
  window.history.replaceState(null, '', '/admin/leads')
})
afterEach(() => window.history.replaceState(null, '', '/'))

const page = (total = 134) => HttpResponse.json(leadList(newestLeads, { pageSize: 20, total }))
const table = () => screen.getByRole('table', { name: 'Leads' })
const cards = () => screen.getByRole('list', { name: 'Leads' })
const lastQuery = (requests: Request[]) => new URL(requests.at(-1)!.url).searchParams

type Answer = () => Response | Promise<Response>

type InboxSetup = { canAssign?: boolean; search?: string; answer?: Answer; trips?: Answer }

function renderInbox({ canAssign = true, search = '', answer = () => page(), trips }: InboxSetup = {}) {
  const leads = leadsHandler(answer)
  const staff = staffOptionsHandler()
  server.use(leads.handler, staff.handler, tripListHandler(trips).handler)
  renderWithQuery(<LeadsInbox initial={parseLeadInbox(new URLSearchParams(search))} canAssign={canAssign} />)
  return { leads, staff }
}

describe('LeadsInbox, the list (spec M2-05 AC-2)', () => {
  it('shows the API total, the table columns and a card list', async () => {
    renderInbox()

    expect(await screen.findByText('134 leads')).toBeInTheDocument()
    expect(screen.getByText('from the website and the team')).toBeInTheDocument()
    const headers = within(table())
      .getAllByRole('columnheader')
      .map((header) => header.textContent)
    expect(headers).toEqual([
      'Received on',
      'Name/Contact',
      'Request and Persons',
      'Expected Dates',
      'Status',
      'Assigned to',
    ])
    const first = within(table()).getAllByRole('row')[1]!
    expect(first).toHaveTextContent('November 17th, 2026')
    expect(first).toHaveTextContent('Website (9:42 AM)')
    expect(first).toHaveTextContent('TV 2611.58 · +92 300 1234567')
    expect(first).toHaveTextContent('Naran, Kaghan & Babusar Top Tour')
    expect(first).toHaveTextContent('Trip · 2 adults')
    expect(first).toHaveTextContent('December 4th, 2026 to December 8th, 2026 · 5 days')
    expect(first).toHaveTextContent('Unassigned')
    expect(within(cards()).getAllByRole('listitem')).toHaveLength(5)
  })

  it('says "Your leads" and leaves out the assignee for sales (AC-2, AC-1)', async () => {
    const { staff } = renderInbox({ canAssign: false, answer: () => page(8) })

    expect(await screen.findByText('8 leads')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Your leads' })).toBeInTheDocument()
    expect(screen.getByText('assigned to you')).toBeInTheDocument()
    expect(within(table()).queryByRole('columnheader', { name: 'Assigned to' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Assigned to/ })).not.toBeInTheDocument()
    expect(staff.requests).toHaveLength(0)
  })

  it('shows the end date as not given, and no dates as Not set', async () => {
    renderInbox({
      answer: () =>
        HttpResponse.json(
          leadList([
            leadItem({ travelEndDate: null }),
            leadItem({ id: '1a5c6b7d-8e9f-4a0b-8c1d-3e4f5a6b7c8d', travelStartDate: null, travelEndDate: null }),
          ]),
        ),
    })

    await screen.findByText('2 leads')
    const rows = within(table()).getAllByRole('row').slice(1)
    expect(rows[0]).toHaveTextContent('December 4th, 2026End date not given')
    expect(rows[1]).toHaveTextContent('Not set')
  })
})

describe('LeadsInbox, search and filters (spec M2-05 AC-4, AC-5)', () => {
  it('searches after typing stops and on Enter, back on page 1', async () => {
    const { leads } = renderInbox({ search: 'page=3' })
    await screen.findByText('134 leads')

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search leads' }), 'TV 2611.58')
    await waitFor(() => expect(lastQuery(leads.requests).get('q')).toBe('TV 2611.58'))
    expect(lastQuery(leads.requests).get('page')).toBe('1')

    await userEvent.clear(screen.getByRole('searchbox', { name: 'Search leads' }))
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search leads' }), 'Hamza{Enter}')
    expect(window.location.search).toBe('?q=Hamza')
  })

  it('asks for a tab, presses it, and Clear filters goes back to Open (Q4 A)', async () => {
    const { leads } = renderInbox()
    await screen.findByText('134 leads')
    expect(screen.getByRole('button', { name: 'Open' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'New' }))
    await waitFor(() => expect(lastQuery(leads.requests).getAll('status')).toEqual(['new']))
    expect(screen.getByRole('button', { name: 'New' })).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    await waitFor(() => expect(lastQuery(leads.requests).getAll('status')).toHaveLength(5))
    expect(screen.getByRole('button', { name: 'Open' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('sends several values with Exclude, and the chip says so', async () => {
    const { leads } = renderInbox()
    await screen.findByText('134 leads')

    await userEvent.click(screen.getByRole('button', { name: 'Source' }))
    await userEvent.click(screen.getByRole('option', { name: 'Facebook' }))
    await userEvent.click(screen.getByRole('option', { name: 'Instagram' }))
    await userEvent.click(screen.getByRole('button', { name: 'Exclude' }))

    await waitFor(() => expect(lastQuery(leads.requests).get('sourceMode')).toBe('exclude'))
    expect(lastQuery(leads.requests).getAll('source')).toEqual(['facebook', 'instagram'])
    expect(screen.getByRole('button', { name: 'Source: not Facebook +1' })).toBeInTheDocument()
  })

  it('offers Me, Unassigned and the team to an admin (AC-5)', async () => {
    const { leads } = renderInbox()
    await screen.findByText('134 leads')

    await userEvent.click(screen.getByRole('button', { name: 'Assigned to' }))
    const names = (await screen.findAllByRole('option')).map((option) => option.textContent)
    expect(names).toEqual([
      'Me',
      'Unassigned',
      'Ayesha KhanAdmin',
      'Bilal AhmedSales',
      'Sara MalikSales',
      'Zainab AliSuper admin',
    ])

    await userEvent.click(screen.getByRole('option', { name: /Bilal Ahmed/ }))
    await waitFor(() =>
      expect(lastQuery(leads.requests).getAll('assignee')).toEqual(['3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f']),
    )
    expect(screen.getByRole('button', { name: 'Assigned to: Bilal Ahmed' })).toBeInTheDocument()
  })

  it('sends the place from More filters (AC-4)', async () => {
    const { leads } = renderInbox()
    await screen.findByText('134 leads')

    await userEvent.click(screen.getByRole('button', { name: 'More filters' }))
    const dialog = screen.getByRole('dialog', { name: 'More filters' })
    await userEvent.type(within(dialog).getByLabelText("Customer's city"), 'Lahore')
    await userEvent.type(within(dialog).getByLabelText('Destination'), 'Hunza')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Show leads' }))

    await waitFor(() => expect(lastQuery(leads.requests).get('city')).toBe('Lahore'))
    expect(lastQuery(leads.requests).get('destination')).toBe('Hunza')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens More filters with motion that reduced motion turns off (AC-17)', async () => {
    renderInbox()
    await screen.findByText('134 leads')

    const trigger = screen.getByRole('button', { name: 'More filters' })
    expect(trigger).toHaveClass('active:scale-95', 'motion-reduce:transition-none')

    await userEvent.click(trigger)

    expect(screen.getByRole('dialog', { name: 'More filters' })).toHaveClass(
      'data-open:animate-in',
      'data-open:zoom-in-95',
      'duration-300',
      'motion-reduce:animate-none',
    )
  })

  it('limits the height of More filters and scrolls inside it (spec M9-06 AC-5)', async () => {
    renderInbox()
    await screen.findByText('134 leads')

    await userEvent.click(screen.getByRole('button', { name: 'More filters' }))

    expect(screen.getByRole('dialog', { name: 'More filters' })).toHaveClass('max-h-viewport-lg', 'overflow-y-auto')
  })
})

describe('LeadsInbox, sort and pages (spec M2-05 AC-6)', () => {
  it('sorts by a column header and by the sort menu', async () => {
    const { leads } = renderInbox()
    await screen.findByText('134 leads')

    await userEvent.click(within(table()).getByRole('button', { name: 'Name/Contact' }))
    await waitFor(() => expect(lastQuery(leads.requests).get('sort')).toBe('name'))
    expect(lastQuery(leads.requests).get('order')).toBe('asc')

    await userEvent.click(screen.getByRole('combobox', { name: 'Sort' }))
    await userEvent.click(screen.getByRole('option', { name: 'Expected date, latest' }))
    await waitFor(() => expect(lastQuery(leads.requests).get('sort')).toBe('travel_dates'))
    expect(lastQuery(leads.requests).get('order')).toBe('desc')
  })

  it('shows where the page is, moves to a page and changes the rows per page', async () => {
    const { leads } = renderInbox({ search: 'page=2' })

    expect(await screen.findByText('Showing 21 to 40 of 134')).toBeInTheDocument()
    const pages = screen.getByRole('navigation', { name: 'Pages' })
    expect(within(pages).getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')

    await userEvent.click(within(pages).getByRole('button', { name: 'Page 3' }))
    await waitFor(() => expect(lastQuery(leads.requests).get('page')).toBe('3'))

    await userEvent.click(screen.getByRole('combobox', { name: 'Rows per page' }))
    await userEvent.click(screen.getByRole('option', { name: '50' }))
    await waitFor(() => expect(lastQuery(leads.requests).get('pageSize')).toBe('50'))
    expect(lastQuery(leads.requests).get('page')).toBe('1')
  })

  it('keeps the rows, marked busy, while the next page loads', async () => {
    let next = false
    renderInbox({
      answer: async () => {
        if (!next) return page()
        await delay('infinite')
        return page()
      },
    })
    await screen.findByText('134 leads')

    next = true
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))

    await waitFor(() => expect(table()).toHaveAttribute('aria-busy', 'true'))
    expect(within(table()).getByText('Hamza Iqbal')).toBeInTheDocument()
  })
})

describe('LeadsInbox, links (spec M2-05 AC-8)', () => {
  it('opens the lead from a row click, a name link or a card, and keeps phones as plain text', async () => {
    renderInbox()
    await screen.findByText('134 leads')

    await userEvent.click(within(within(table()).getAllByRole('row')[1]!).getAllByRole('cell')[0]!)
    expect(push).toHaveBeenCalledWith('/admin/leads/7c1e2d3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f')
    expect(within(table()).getAllByRole('link', { name: 'Hamza Iqbal' })[0]).toHaveAttribute(
      'href',
      '/admin/leads/7c1e2d3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f',
    )
    expect(within(cards()).getAllByRole('link')[0]).toHaveAttribute(
      'href',
      '/admin/leads/7c1e2d3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f',
    )
    const callLinks = screen
      .getAllByRole('link')
      .filter((link) => /^(tel:|https:\/\/wa\.me)/.test(link.getAttribute('href') ?? ''))
    expect(callLinks).toEqual([])
  })

  it('opens the lead with Enter on its name link, one tab stop per row', async () => {
    renderInbox()
    await screen.findByText('134 leads')
    const row = within(table()).getAllByRole('row')[1]!
    const nameLink = within(row).getByRole('link', { name: 'Hamza Iqbal' })
    const opened = vi.fn((event: MouseEvent) => event.preventDefault())
    nameLink.addEventListener('click', opened)

    nameLink.focus()
    await userEvent.keyboard('{Enter}')

    expect(nameLink).toHaveFocus()
    expect(opened).toHaveBeenCalledTimes(1)
    expect(row).not.toHaveAttribute('tabindex')
  })
})

describe('LeadsInbox, states (spec M2-05 AC-9)', () => {
  it('shows skeletons, marked busy, while the first page loads', () => {
    renderInbox({
      answer: async () => {
        await delay('infinite')
        return page()
      },
    })

    expect(screen.getByText('Loading leads')).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Leads' })).toHaveAttribute('aria-busy', 'true')
  })

  it('says no leads yet, in the words for each role', async () => {
    renderInbox({ answer: () => HttpResponse.json(leadList([])) })
    expect(await screen.findByRole('heading', { name: 'No leads yet' })).toBeInTheDocument()
    expect(screen.getByText('Quote requests from the website appear here.')).toBeInTheDocument()
  })

  it('tells sales a lead appears once assigned', async () => {
    renderInbox({ canAssign: false, answer: () => HttpResponse.json(leadList([])) })
    expect(await screen.findByRole('heading', { name: 'No leads assigned to you yet' })).toBeInTheDocument()
    expect(screen.getByText('When an admin assigns you a lead, it appears here.')).toBeInTheDocument()
  })

  it('offers Clear filters when nothing matches', async () => {
    const { leads } = renderInbox({ search: 'city=Quetta', answer: () => HttpResponse.json(leadList([])) })

    expect(await screen.findByRole('heading', { name: 'No leads match these filters' })).toBeInTheDocument()
    expect(screen.getByText('Try another name, phone or TV number, or clear the filters.')).toBeInTheDocument()
    await userEvent.click(
      within(screen.getByRole('region', { name: 'Lead results' })).getByRole('button', { name: 'Clear filters' }),
    )
    await waitFor(() => expect(lastQuery(leads.requests).get('city')).toBeNull())
  })

  it('shows the error with Try again for a server or network failure', async () => {
    let failing = true
    const { leads } = renderInbox({ answer: () => (failing ? apiError(500, 'Internal server error') : page()) })

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('We could not load the leads')
    expect(alert).toHaveTextContent('Check your connection and try again.')
    failing = false
    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('134 leads')).toBeInTheDocument()
    expect(leads.requests).toHaveLength(2)
  })

  it('shows the error for a network failure too', async () => {
    renderInbox({ answer: () => HttpResponse.error() })
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not load the leads')
  })

  it('swaps the loaded rows in with motion that reduced motion turns off (AC-17)', async () => {
    renderInbox()
    await screen.findByText('134 leads')
    expect(screen.getByRole('region', { name: 'Lead results' })).toHaveClass(
      'starting:opacity-0',
      'motion-reduce:transition-none',
    )
  })
})

describe('LeadsInbox, the board view (spec M4-01 AC-1, AC-5, AC-10, AC-12)', () => {
  const views = () => screen.getByRole('group', { name: 'View' })

  it('switches to the board and back, keeping it in the URL (AC-1)', async () => {
    renderInbox()
    await screen.findByText('134 leads')
    expect(within(views()).getByRole('button', { name: 'Table' })).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(within(views()).getByRole('button', { name: 'Board' }))
    expect(within(views()).getByRole('button', { name: 'Board' })).toHaveAttribute('aria-pressed', 'true')
    expect(window.location.search).toBe('?view=board')
    expect(await screen.findByRole('navigation', { name: 'Lead statuses' })).toBeInTheDocument()
    expect(screen.queryByRole('table', { name: 'Leads' })).not.toBeInTheDocument()

    await userEvent.click(within(views()).getByRole('button', { name: 'Table' }))
    expect(window.location.search).toBe('')
    expect(screen.queryByRole('navigation', { name: 'Lead statuses' })).not.toBeInTheDocument()
  })

  it('opens on the board from the URL, with the same toolbar and sort (AC-1, AC-12)', async () => {
    renderInbox({ search: 'view=board' })

    expect(await screen.findByRole('navigation', { name: 'Lead statuses' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Status' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('combobox', { name: 'Sort' })).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Search leads' })).toBeInTheDocument()
  })

  it('shows the M2-05 empty state on a board with no leads at all (AC-10)', async () => {
    renderInbox({ search: 'view=board', answer: () => HttpResponse.json(leadList([])) })

    expect(await screen.findByText('No leads yet')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Lead statuses' })).not.toBeInTheDocument()
  })
})

describe('LeadsInbox, Add lead (spec M4-02 AC-1)', () => {
  it.each(['', 'view=board'])('links Add lead to the new lead page (search "%s")', async (search) => {
    renderInbox({ search })

    expect(await screen.findByRole('link', { name: 'Add lead' })).toHaveAttribute('href', '/admin/leads/new')
  })
})

describe('LeadsInbox, the Quick quote tag (spec M4-07 AC-10)', () => {
  it('tags website trip, hotel and transport requests in the table and the cards, not contact messages', async () => {
    renderInbox()
    await screen.findByText('134 leads')

    const rowOf = (name: string) => within(table()).getByRole('row', { name: new RegExp(name) })
    expect(within(rowOf('Hamza Iqbal')).getByText('Quick quote')).toBeInTheDocument()
    expect(within(rowOf('Kamran Shah')).queryByText('Quick quote')).not.toBeInTheDocument()
    expect(within(cards()).getAllByText('Quick quote')).toHaveLength(4)
  })
})

describe('LeadsInbox, trip and exact city filters (spec M4-08 AC-9, AC-11)', () => {
  it('offers "No trip chosen" and every trip A to Z, and sends the pick', async () => {
    const { leads } = renderInbox()
    await screen.findByText('134 leads')

    await userEvent.click(screen.getByRole('button', { name: 'Trip' }))
    const names = (await screen.findAllByRole('option')).map((option) => option.textContent)
    expect(names).toEqual([
      'No trip chosen',
      'Corporate retreat in Galyat',
      'Hunza and Attabad Lake',
      'Naran, Kaghan & Babusar Top',
      'Shogran and Siri Paye',
    ])
    await userEvent.click(screen.getByRole('option', { name: 'Naran, Kaghan & Babusar Top' }))

    await waitFor(() => expect(lastQuery(leads.requests).getAll('trip')).toEqual([NARAN_TRIP.id]))
    expect(screen.getByRole('button', { name: 'Trip: Naran, Kaghan & Babusar Top' })).toBeInTheDocument()
  })

  it('opens a dashboard link with the trip chip set', async () => {
    renderInbox({ search: `trip=${NARAN_TRIP.id}&trip=none&tripMode=exclude` })

    expect(await screen.findByRole('button', { name: 'Trip: not Naran, Kaghan & Babusar Top +1' })).toBeInTheDocument()
  })

  it('says when the trips could not load, and asks again', async () => {
    let fail = true
    renderInbox({ trips: () => (fail ? apiError(500, 'Server error') : HttpResponse.json(leadList([]))) })

    expect(await screen.findByText('Could not load trips', {}, { timeout: 5000 })).toBeInTheDocument()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('button', { name: 'Trip' })).toBeInTheDocument()
  })

  it('shows the exact city from a link, and removing it drops it', async () => {
    const { leads } = renderInbox({ search: 'cityIs=Lahore' })
    await screen.findByText('134 leads')
    expect(lastQuery(leads.requests).getAll('cityIs')).toEqual(['Lahore'])

    await userEvent.click(screen.getByRole('button', { name: 'Remove City: Lahore' }))

    await waitFor(() => expect(lastQuery(leads.requests).has('cityIs')).toBe(false))
    expect(screen.queryByRole('button', { name: /City: Lahore/ })).not.toBeInTheDocument()
  })

  it('names "Other cities" and clears it with Clear filters', async () => {
    renderInbox({ search: 'cityIs=Lahore&cityIs=none&cityIsMode=exclude' })

    expect(await screen.findByRole('button', { name: 'Remove Other cities' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(screen.queryByRole('button', { name: 'Remove Other cities' })).not.toBeInTheDocument()
  })
})

describe('LeadsInbox accessibility (spec M7-01 AC-1, AC-7, AC-11)', () => {
  it('has no problems axe can find', async () => {
    renderInbox()
    await screen.findByText('134 leads')

    expect(await axeViolations(document.body)).toEqual([])
  })
})
