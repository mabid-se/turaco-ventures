import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { type BlockedFilters, NO_BLOCKED_FILTERS } from '@/lib/ip-blocks'
import { automaticBlock, endedManualBlock, endIpBlockHandler, ipBlocksHandler } from '@/test/handlers/ip-blocks'
import { page } from '@/test/handlers/staff'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import BlockedList from './BlockedList'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))

type Answer = (request: Request) => Response | Promise<Response>

/** The list as the view drives it: the filters live in state here, in the URL there. */
const Harness = ({ initial }: { initial: BlockedFilters }) => {
  const [filters, setFilters] = useState(initial)
  return (
    <>
      <BlockedList filters={filters} onChange={setFilters} />
      <Toaster />
    </>
  )
}

function showList({ initial = NO_BLOCKED_FILTERS, answer }: { initial?: BlockedFilters; answer?: Answer } = {}) {
  const list = ipBlocksHandler(answer)
  server.use(list.handler)
  renderWithQuery(<Harness initial={initial} />)
  return { list }
}
const lastQuery = (requests: Request[]) => new URL(requests.at(-1)!.url).searchParams.toString()
const table = () => screen.getByRole('table', { name: 'Blocked addresses' })
const autoRow = () => screen.findByRole('row', { name: /203\.0\.113\.50/ })

describe('BlockedList (spec M7-09 AC-3)', () => {
  it('shows one row per block with its columns', async () => {
    showList()

    const auto = within(await autoRow())
    expect(
      within(table())
        .getAllByRole('columnheader')
        .map((cell) => cell.textContent),
    ).toEqual(['IP', 'Status', 'Kind', 'Reason', 'Started', 'Ends', 'By', 'Stopped', 'Actions'])
    expect(auto.getByText('Active')).toBeInTheDocument()
    expect(auto.getAllByText('Automatic')).toHaveLength(2)
    expect(auto.getByText('20 refused requests in 10 minutes')).toBeInTheDocument()
    expect(auto.getByText('December 13th, 2026, 2:00 PM')).toBeInTheDocument()
    expect(auto.getByText('December 13th, 2026, 3:00 PM')).toBeInTheDocument()
    expect(auto.getByText('14')).toBeInTheDocument()
  })

  it('shows who made an ended block, that it has no end, and when and by whom it ended', async () => {
    showList()
    await autoRow()

    const ended = within(screen.getByRole('row', { name: /198\.51\.100\.7/ }))
    expect(ended.getByText('Ended')).toBeInTheDocument()
    expect(ended.getByText('Manual')).toBeInTheDocument()
    expect(ended.getByText('Until unblocked')).toBeInTheDocument()
    expect(ended.getByText('Hina Raza')).toBeInTheDocument()
    expect(ended.getByText('Ended December 12th, 2026, 3:30 PM by Ayesha Khan')).toBeInTheDocument()
    expect(ended.queryByRole('button', { name: 'Unblock' })).toBeNull()
  })

  it('shows the blocks as cards below 1024 px', async () => {
    showList()
    await autoRow()

    const cards = screen.getByRole('list', { name: 'Blocked addresses' })
    expect(within(cards).getAllByRole('listitem')).toHaveLength(2)
    expect(within(cards).getByText('203.0.113.50')).toBeInTheDocument()
  })

  it('filters by status, kind and IP, back on page 1', async () => {
    const { list } = showList({ initial: { ...NO_BLOCKED_FILTERS, page: 2 } })
    await autoRow()

    await userEvent.click(screen.getByRole('button', { name: 'Active' }))
    await waitFor(() => expect(lastQuery(list.requests)).toBe('page=1&pageSize=20&status=active'))
    await userEvent.click(screen.getByRole('button', { name: 'Manual' }))
    await waitFor(() => expect(lastQuery(list.requests)).toBe('page=1&pageSize=20&status=active&kind=manual'))
    await userEvent.type(screen.getByRole('searchbox', { name: 'IP' }), '203.0.113.50{Enter}')
    await waitFor(() =>
      expect(lastQuery(list.requests)).toBe('page=1&pageSize=20&status=active&kind=manual&ip=203.0.113.50'),
    )
  })
})

describe('BlockedList, unblock (spec M7-09 AC-7)', () => {
  it('unblocks after the confirmation, and the row shows Ended', async () => {
    const end = endIpBlockHandler()
    server.use(end.handler)
    showList()
    await userEvent.click(within(await autoRow()).getByRole('button', { name: 'Unblock' }))
    const confirm = screen.getByRole('alertdialog', { name: 'Unblock 203.0.113.50?' })
    const ended = automaticBlock({ status: 'ended', endedAt: '2026-12-13T09:30:00.000Z' })
    server.use(ipBlocksHandler(() => HttpResponse.json(page([ended, endedManualBlock]))).handler)

    await userEvent.click(within(confirm).getByRole('button', { name: 'Unblock' }))

    expect(await screen.findByText('203.0.113.50 is unblocked')).toBeInTheDocument()
    expect(new URL(end.requests[0]!.url).pathname).toBe('/api/v1/admin/ip-blocks/b-auto')
    await waitFor(() => expect(within(screen.getByRole('row', { name: /203\.0\.113\.50/ })).getByText('Ended')))
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it.each([
    [404, 'Block not found'],
    [409, 'This block has already ended'],
  ])('shows the API message in a toast on %i and asks for the list again', async (status, message) => {
    server.use(endIpBlockHandler(() => apiError(status, message)).handler)
    const { list } = showList()
    await userEvent.click(within(await autoRow()).getByRole('button', { name: 'Unblock' }))

    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Unblock' }))

    expect(await screen.findByText(message)).toBeInTheDocument()
    await waitFor(() => expect(list.requests).toHaveLength(2))
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('keeps the confirmation open with a message when the network fails', async () => {
    server.use(endIpBlockHandler(() => HttpResponse.error()).handler)
    showList()
    await userEvent.click(within(await autoRow()).getByRole('button', { name: 'Unblock' }))

    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Unblock' }))

    expect(
      await within(screen.getByRole('alertdialog')).findByText(
        'We could not unblock this address. Check your connection and try again.',
      ),
    ).toBeInTheDocument()
  })
})

describe('BlockedList states (spec M7-09 AC-8)', () => {
  it('says when nothing is blocked yet', async () => {
    showList({ answer: () => HttpResponse.json(page([])) })

    expect(await screen.findByText('No blocked addresses')).toBeInTheDocument()
    expect(screen.getByText('Addresses show here when our server or an admin blocks them.')).toBeInTheDocument()
  })

  it('says when no block matches, and clears the filters', async () => {
    const { list } = showList({
      initial: { ...NO_BLOCKED_FILTERS, kind: 'manual' },
      answer: () => HttpResponse.json(page([])),
    })

    expect(await screen.findByText('Nothing matches')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!)
    await waitFor(() => expect(lastQuery(list.requests)).toBe('page=1&pageSize=20'))
  })

  it('offers Try again when the list fails', async () => {
    let calls = 0
    showList({
      answer: () => {
        calls += 1
        return calls === 1 ? apiError(500, 'Boom') : HttpResponse.json(page([automaticBlock()]))
      },
    })

    expect(await screen.findByText('We could not load this list')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await autoRow()).toBeInTheDocument()
  })

  it("shows the API's message when a filter is refused", async () => {
    showList({ answer: () => apiError(400, 'ip must be an IP address') })

    expect(await screen.findByText('Check the filters')).toBeInTheDocument()
    expect(screen.getByText('ip must be an IP address')).toBeInTheDocument()
  })
})
