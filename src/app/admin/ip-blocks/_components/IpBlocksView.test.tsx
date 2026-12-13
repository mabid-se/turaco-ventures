import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { parseIpBlocksView } from '@/lib/ip-blocks'
import {
  automaticBlock,
  createIpBlockHandler,
  endedManualBlock,
  ipBlocksHandler,
  refusedRequestsHandler,
} from '@/test/handlers/ip-blocks'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import IpBlocksView from './IpBlocksView'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))
beforeEach(() => window.history.replaceState(null, '', '/admin/ip-blocks'))
afterEach(() => window.history.replaceState(null, '', '/'))

function showView(search = '') {
  const blocks = ipBlocksHandler()
  const refused = refusedRequestsHandler()
  server.use(blocks.handler, refused.handler)
  renderWithQuery(
    <>
      <IpBlocksView initial={parseIpBlocksView(new URLSearchParams(search))} today="2026-12-13" />
      <Toaster />
    </>,
  )
  return { blocks, refused }
}
const tab = (name: string) => screen.getByRole('tab', { name })
const dialog = () => screen.getByRole('dialog', { name: 'Block an address' })

describe('IpBlocksView (spec M7-09 AC-2)', () => {
  it('shows the title, the intro and two tabs, Blocked first', async () => {
    const { blocks, refused } = showView()

    expect(screen.getByRole('heading', { level: 1, name: 'Blocked addresses' })).toBeInTheDocument()
    expect(screen.getByText('Requests our server refused, and the addresses it blocks.')).toBeInTheDocument()
    expect(screen.getAllByRole('tab').map((item) => item.textContent)).toEqual(['Blocked', 'Refused requests'])
    expect(tab('Blocked')).toHaveAttribute('aria-selected', 'true')
    await waitFor(() => expect(blocks.requests).toHaveLength(1))
    expect(refused.requests).toHaveLength(0)
  })

  it('keeps the open tab in the URL, and Back goes to the earlier one', async () => {
    const { refused } = showView()

    await userEvent.click(tab('Refused requests'))

    expect(window.location.search).toBe('?tab=refused')
    expect(tab('Refused requests')).toHaveAttribute('aria-selected', 'true')
    await waitFor(() => expect(refused.requests).toHaveLength(1))
    window.history.back()
    await waitFor(() => expect(tab('Blocked')).toHaveAttribute('aria-selected', 'true'))
  })

  it('moves between the tabs with the arrow keys', async () => {
    const { blocks, refused } = showView()
    await waitFor(() => expect(blocks.requests).toHaveLength(1))

    tab('Blocked').focus()
    await userEvent.keyboard('{ArrowRight}')

    expect(tab('Refused requests')).toHaveAttribute('aria-selected', 'true')
    expect(tab('Refused requests')).toHaveFocus()
    // Wait for the tab's request, so it cannot reach the next test's handler on a slow machine.
    await waitFor(() => expect(refused.requests).toHaveLength(1))
  })
})

describe('IpBlocksView, blocking (spec M7-09 AC-5, AC-6)', () => {
  it('opens the block dialog with the IP of a refused request filled in', async () => {
    showView('tab=refused')
    const row = await screen.findByRole('row', { name: /quote-requests/ })

    await userEvent.click(within(row).getByRole('button', { name: 'Block this IP' }))

    expect(within(dialog()).getByRole('textbox', { name: 'IP address' })).toHaveValue('203.0.113.50')
  })

  it('offers no block for a refused request with an unknown IP', async () => {
    showView('tab=refused')
    const row = await screen.findByRole('row', { name: /contact/ })

    expect(within(row).queryByRole('button', { name: 'Block this IP' })).toBeNull()
  })

  it('blocks an address, then shows the Blocked tab with it first', async () => {
    showView('tab=refused&reason=turnstile')
    const create = createIpBlockHandler()
    server.use(create.handler)
    await screen.findByRole('row', { name: /quote-requests/ })
    await userEvent.click(screen.getByRole('button', { name: 'Block an address' }))
    await userEvent.type(within(dialog()).getByRole('textbox', { name: 'IP address' }), '198.51.100.9')
    await userEvent.type(within(dialog()).getByRole('textbox', { name: 'Reason' }), 'Floods the contact form')
    const added = automaticBlock({ id: 'b-new', ip: '198.51.100.9', kind: 'manual' })
    server.use(ipBlocksHandler(() => HttpResponse.json(page([added, endedManualBlock]))).handler)

    await userEvent.click(within(dialog()).getByRole('button', { name: 'Block' }))

    expect(await screen.findByText('198.51.100.9 is blocked')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(tab('Blocked')).toHaveAttribute('aria-selected', 'true')
    expect(window.location.search).toBe('')
    expect(await screen.findByRole('row', { name: /198\.51\.100\.9/ })).toBeInTheDocument()
  })
})
