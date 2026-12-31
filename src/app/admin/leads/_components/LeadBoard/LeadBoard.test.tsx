import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { parseLeadInbox } from '@/lib/lead-inbox'
import { leadDetail, updateLeadHandler } from '@/test/handlers/lead-detail'
import { boardAnswer, leadItem, leadsHandler, manyLeads, newestLeads } from '@/test/handlers/leads'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import LeadBoard from '@/app/admin/leads/_components/LeadBoard'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
const push = vi.fn()

beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ push, replace: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => vi.unstubAllGlobals())

type Lead = ReturnType<typeof leadItem>
const [hamza, mehwish, faisal] = newestLeads as [Lead, Lead, Lead]
const unassigned = { ...mehwish, assignedTo: null }
const SAMPLE = { new: { leads: [hamza, mehwish], total: 24 }, in_discussion: { leads: [faisal] } }

/** From 1280 px the row shows the preview; below it, the row opens the lead (AC-7). */
const wide = (matches: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }))

function renderBoard({ search = '', canAssign = true, columns = SAMPLE as Parameters<typeof boardAnswer>[0] } = {}) {
  const leads = leadsHandler(boardAnswer(columns))
  server.use(leads.handler)
  const view = renderWithQuery(
    <>
      <LeadBoard state={parseLeadInbox(new URLSearchParams(search))} canAssign={canAssign} />
      <Toaster />
    </>,
  )
  return { leads, ...view }
}

const statuses = () => screen.getByRole('navigation', { name: 'Lead statuses' })
const rows = () => screen.getByRole('list', { name: /leads$/ })
const statusButton = (name: RegExp) => within(statuses()).getByRole('button', { name })
/** The list row that holds a lead's name. */
const rowOf = (name: string) =>
  within(rows())
    .getAllByRole('listitem')
    .find((item) => within(item).queryByText(name))!

describe('LeadBoard statuses (spec M4-01 AC-2, AC-3)', () => {
  it('lists the filter statuses in order under Open, with the API totals; the first is chosen', async () => {
    renderBoard()

    expect(await within(statuses()).findByRole('button', { name: /New\s+total 24/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    const names = within(statuses())
      .getAllByRole('button')
      .map((button) => button.textContent)
    expect(names).toEqual([
      expect.stringContaining('New'),
      expect.stringContaining('In discussion'),
      expect.stringContaining('Quoted'),
      expect.stringContaining('Postponed'),
      expect.stringContaining('No response'),
    ])
    expect(within(statuses()).getByText('Open')).toBeInTheDocument()
    expect(within(statuses()).queryByText('Finished')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'New' })).toBeInTheDocument()
    expect(within(rows()).getAllByRole('listitem')).toHaveLength(2)
  })

  it('shows another status when it is pressed, and the first left when the chosen one leaves the filter', async () => {
    const { rerender } = renderBoard({ search: 'status=all' })
    expect(await within(statuses()).findByText('Finished')).toBeInTheDocument()

    await userEvent.click(statusButton(/In discussion/))
    expect(await within(rows()).findByText('Faisal Mahmood')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'In discussion' })).toBeInTheDocument()

    rerender(<LeadBoard state={parseLeadInbox(new URLSearchParams('status=new'))} canAssign />)
    expect(screen.getByRole('heading', { level: 2, name: 'New' })).toBeInTheDocument()
  })
})

describe('LeadBoard rows (spec M4-01 AC-4, AC-6, AC-7)', () => {
  it('shows the request, name, number and place, the dates, people and the assignee for admins', async () => {
    renderBoard()
    await within(rows()).findByText('Hamza Iqbal')
    const row = rowOf('Hamza Iqbal')

    expect(row).toHaveTextContent('Trip')
    expect(row).toHaveTextContent('TV 2611.58 · Naran, Kaghan & Babusar Top Tour')
    expect(row).toHaveTextContent('December 4th, 2026 · 5 days')
    expect(row).toHaveTextContent('2 people')
    expect(within(row).getByTitle('Unassigned')).toBeInTheDocument()
    expect(within(rows()).getByTitle('Bilal Ahmed')).toBeInTheDocument()
  })

  it('leaves the assignee out for sales', async () => {
    renderBoard({ canAssign: false })
    await within(rows()).findByText('Hamza Iqbal')
    expect(within(rows()).queryByTitle('Unassigned')).not.toBeInTheDocument()
    expect(within(rows()).queryByTitle('Bilal Ahmed')).not.toBeInTheDocument()
  })

  it('adds the next 20 leads with "Show 20 more", then the button goes', async () => {
    const { leads } = renderBoard({ columns: { new: { leads: manyLeads(25, 'new') } } })
    await within(rows()).findByText('Lead 20')

    await userEvent.click(screen.getByRole('button', { name: 'Show 20 more' }))
    expect(await within(rows()).findByText('Lead 25')).toBeInTheDocument()
    expect(new URL(leads.requests.at(-1)!.url).searchParams.get('page')).toBe('2')
    expect(screen.queryByRole('button', { name: 'Show 20 more' })).not.toBeInTheDocument()
  })

  it('previews a lead from 1280 px, from the row with no request (AC-7)', async () => {
    wide(true)
    const { leads } = renderBoard()
    await within(rows()).findByText('Hamza Iqbal')
    const asked = leads.requests.length

    await userEvent.click(within(rows()).getByRole('button', { name: 'Mehwish Siddiqui' }))
    const preview = screen.getByRole('complementary', { name: 'Lead preview' })
    expect(within(preview).getByRole('heading', { name: 'Mehwish Siddiqui' })).toBeInTheDocument()
    expect(preview).toHaveTextContent('TV 2611.58')
    expect(within(preview).getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
      'href',
      'https://wa.me/923001234567',
    )
    expect(within(preview).getByRole('link', { name: 'Call' })).toHaveAttribute('href', 'tel:+923001234567')
    expect(preview).toHaveTextContent('Hotel: Hunza')
    expect(preview).toHaveTextContent('2 adults')
    expect(preview).toHaveTextContent('November 17th, 2026, Website (8:15 AM)')
    expect(preview).toHaveTextContent('Bilal Ahmed')
    expect(within(preview).getByRole('link', { name: 'Open lead' })).toHaveAttribute(
      'href',
      `/admin/leads/${mehwish.leadNumber.replace(/[ .]/g, '-')}`,
    )
    expect(push).not.toHaveBeenCalled()
    expect(leads.requests).toHaveLength(asked)
  })

  it('opens the lead below 1280 px, by click or Enter', async () => {
    wide(false)
    renderBoard()
    const row = await screen.findByRole('button', { name: 'Hamza Iqbal' })

    await userEvent.click(row)
    expect(push).toHaveBeenCalledWith(`/admin/leads/${hamza.leadNumber.replace(/[ .]/g, '-')}`)
    row.focus()
    await userEvent.keyboard('{Enter}')
    expect(push).toHaveBeenCalledTimes(2)
  })
})

describe('LeadBoard moves (spec M4-01 AC-8, AC-9, AC-11)', () => {
  it('moves a lead with "Move to": status only, busy, then in its new status with a toast', async () => {
    const moved = { ...hamza, status: 'in_discussion' as const }
    let after = false
    // Held until the busy check, however slow the run (a fixed delay raced the click under load).
    const answer = holdAnswer()
    const update = updateLeadHandler(async () => {
      await answer.held
      after = true
      return HttpResponse.json(leadDetail({ status: 'in_discussion' }))
    })
    const before = boardAnswer(SAMPLE)
    const afterMove = boardAnswer({ new: { leads: [mehwish] }, in_discussion: { leads: [faisal, moved] } })
    server.use(update.handler, leadsHandler((request) => (after ? afterMove(request) : before(request))).handler)
    renderWithQuery(
      <>
        <LeadBoard state={parseLeadInbox(new URLSearchParams(''))} canAssign />
        <Toaster />
      </>,
    )

    await userEvent.click(await screen.findByRole('button', { name: 'Move Hamza Iqbal to another status' }))
    const items = screen.getAllByRole('menuitem').map((item) => item.textContent)
    expect(items).toHaveLength(8)
    expect(items).not.toContain('New')
    await userEvent.click(screen.getByRole('menuitem', { name: 'In discussion' }))

    await waitFor(() => expect(rowOf('Hamza Iqbal')).toHaveAttribute('aria-busy', 'true'))
    answer.release()
    expect((await screen.findAllByText('Lead updated'))[0]).toBeInTheDocument()
    expect(await update.requests[0]!.json()).toEqual({ status: 'in_discussion' })
    await waitFor(() => expect(within(rows()).queryByText('Hamza Iqbal')).not.toBeInTheDocument())
    expect(statusButton(/In discussion/)).toHaveTextContent('2')
  })

  it('moves a lead with the keyboard only (spec M7-01 AC-6)', async () => {
    const update = updateLeadHandler(() => HttpResponse.json(leadDetail({ status: 'quoted' })))
    server.use(update.handler)
    renderBoard({ columns: { new: { leads: [unassigned] } } })

    ;(await screen.findByRole('button', { name: 'Move Mehwish Siddiqui to another status' })).focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.getAllByRole('menuitem')[0]).toHaveFocus())
    while (document.activeElement?.textContent !== 'Quoted') await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Enter}')

    await waitFor(() => expect(update.requests).toHaveLength(1))
    expect(await update.requests[0]!.json()).toEqual({ status: 'quoted' })
  })

  it("keeps the lead and shows the API's message when the move is refused", async () => {
    const message = 'Assign the lead to someone before moving it past New'
    server.use(updateLeadHandler(() => apiError(400, message, [{ field: 'assignedToId', message }])).handler)
    renderBoard({ columns: { new: { leads: [unassigned] } } })

    await userEvent.click(await screen.findByRole('button', { name: 'Move Mehwish Siddiqui to another status' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Quoted' }))

    expect((await screen.findAllByText(message))[0]).toBeInTheDocument()
    expect(within(rows()).getByText('Mehwish Siddiqui')).toBeInTheDocument()
  })

  it('says it could not move the lead when the server fails', async () => {
    server.use(updateLeadHandler(() => apiError(500, 'Something went wrong')).handler)
    renderBoard()

    await userEvent.click(await screen.findByRole('button', { name: 'Move Hamza Iqbal to another status' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Quoted' }))

    expect((await screen.findAllByText('We could not move the lead. Try again.'))[0]).toBeInTheDocument()
  })

  it('moves the previewed lead from the preview', async () => {
    wide(true)
    const update = updateLeadHandler()
    server.use(update.handler)
    renderBoard()
    await within(rows()).findByText('Hamza Iqbal')

    const preview = screen.getByRole('complementary', { name: 'Lead preview' })
    await userEvent.click(within(preview).getByRole('button', { name: 'Confirmed' }))
    await waitFor(() => expect(update.requests).toHaveLength(1))
    expect(new URL(update.requests[0]!.url).pathname).toBe(`/api/v1/admin/leads/${hamza.id}`)
  })

  it('lets each row be dragged with a mouse or touch (AC-11)', async () => {
    renderBoard()
    await within(rows()).findByText('Hamza Iqbal')
    const row = rowOf('Hamza Iqbal')
    expect(row).toHaveAttribute('data-draggable', 'true')
  })
})

describe('LeadBoard states (spec M4-01 AC-10)', () => {
  it('shows skeleton rows while a list loads', () => {
    server.use(leadsHandler(() => new Promise<Response>(() => {})).handler)
    renderWithQuery(<LeadBoard state={parseLeadInbox(new URLSearchParams(''))} canAssign />)
    expect(screen.getByRole('list', { name: 'Loading leads' })).toHaveAttribute('aria-busy', 'true')
  })

  it('says No leads for an empty status', async () => {
    renderBoard({ columns: { new: { leads: [] } } })
    expect(await screen.findByText('No leads')).toBeInTheDocument()
  })

  it('shows Try again in the list that failed', async () => {
    let fail = true
    const answer = boardAnswer(SAMPLE)
    server.use(leadsHandler((request) => (fail ? apiError(500, 'Something went wrong') : answer(request))).handler)
    renderWithQuery(<LeadBoard state={parseLeadInbox(new URLSearchParams(''))} canAssign />)

    expect(await screen.findByText('We could not load these leads')).toBeInTheDocument()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await within(rows()).findByText('Hamza Iqbal')).toBeInTheDocument()
  })
})

describe('LeadBoard, the Quick quote tag (spec M4-07 AC-10)', () => {
  it('tags a website request in its row and its preview', async () => {
    wide(true)
    renderBoard()
    await within(rows()).findByText('Hamza Iqbal')

    expect(within(rowOf('Hamza Iqbal')).getByText('Quick quote')).toBeInTheDocument()
    await userEvent.click(within(rowOf('Hamza Iqbal')).getByRole('button', { name: 'Hamza Iqbal' }))
    const preview = screen.getByRole('complementary', { name: 'Lead preview' })
    expect(within(preview).getByText('Quick quote')).toBeInTheDocument()
  })
})
