import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { createIpBlockHandler } from '@/test/handlers/ip-blocks'
import { apiError } from '@/test/handlers/staff-invites'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import BlockDialog from './BlockDialog'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }))
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-13T09:00:00.000Z'))
})
afterEach(() => vi.useRealTimers())

type Answer = (request: Request) => Response | Promise<Response>

/** The dialog as the view drives it: open with an IP or empty; it closes itself after a block. */
const Harness = ({ ip, onBlocked }: { ip: string; onBlocked: () => void }) => {
  const [open, setOpen] = useState(true)
  return (
    <>
      <BlockDialog open={open} ip={ip} onOpenChange={setOpen} onBlocked={onBlocked} />
      <Toaster />
    </>
  )
}

function showDialog({ ip = '', answer }: { ip?: string; answer?: Answer } = {}) {
  const create = createIpBlockHandler(answer)
  server.use(create.handler)
  const onBlocked = vi.fn()
  renderWithQuery(<Harness ip={ip} onBlocked={onBlocked} />)
  return { create, onBlocked }
}
const dialog = () => screen.getByRole('dialog', { name: 'Block an address' })
const ipBox = () => within(dialog()).getByRole('textbox', { name: 'IP address' })
const reasonBox = () => within(dialog()).getByRole('textbox', { name: 'Reason' })
const blockButton = () => within(dialog()).getByRole('button', { name: 'Block' })
const bodyOf = async (request: Request) => (await request.clone().json()) as Record<string, unknown>

describe('BlockDialog, the form (spec M7-09 AC-6, Q2 A)', () => {
  it('asks for the IP, a reason and how long, "Until unblocked" picked, with the warning', () => {
    showDialog()

    const ends = within(dialog()).getByRole('group', { name: 'Ends' })
    expect(
      within(ends)
        .getAllByRole('radio')
        .map((radio) => radio.getAttribute('value')),
    ).toEqual(['1', '7', '30', ''])
    for (const name of ['1 day', '7 days', '30 days', 'Until unblocked']) {
      expect(within(ends).getByRole('radio', { name })).toBeInTheDocument()
    }
    expect(within(ends).getByRole('radio', { name: 'Until unblocked' })).toBeChecked()
    expect(
      within(dialog()).getByText(
        'One mobile address can be shared by many real customers, and if it is your own address you lose access too.',
      ),
    ).toBeInTheDocument()
  })

  it('starts with the IP it was opened with', () => {
    showDialog({ ip: '203.0.113.50' })

    expect(ipBox()).toHaveValue('203.0.113.50')
  })

  it('checks the IP and the reason before sending', async () => {
    const { create } = showDialog()

    await userEvent.type(ipBox(), '999.1.1')
    await userEvent.type(reasonBox(), 'ab')
    await userEvent.click(blockButton())

    expect(await within(dialog()).findByText('Enter an IP address like 203.0.113.50')).toBeInTheDocument()
    expect(within(dialog()).getByText('Write a reason of at least 3 characters')).toBeInTheDocument()
    expect(create.requests).toHaveLength(0)
  })

  it('blocks until someone unblocks it, with no end sent', async () => {
    const { create, onBlocked } = showDialog({ ip: '203.0.113.50' })

    await userEvent.type(reasonBox(), ' Floods the quote form ')
    await userEvent.click(blockButton())

    expect(await screen.findByText('203.0.113.50 is blocked')).toBeInTheDocument()
    expect(await bodyOf(create.requests[0]!)).toEqual({ ip: '203.0.113.50', reason: 'Floods the quote form' })
    expect(onBlocked).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('sends the end 7 days from now, once, while the button is busy', async () => {
    let release = () => {}
    const { create } = showDialog({
      ip: '203.0.113.50',
      answer: () =>
        new Promise((resolve) => {
          release = () => resolve(HttpResponse.json({}, { status: 201 }))
        }),
    })
    await userEvent.type(reasonBox(), 'Floods the quote form')
    await userEvent.click(within(dialog()).getByRole('radio', { name: '7 days' }))

    await userEvent.click(blockButton())
    const busy = await within(dialog()).findByRole('button', { name: 'Blocking' })
    expect(busy).toBeDisabled()
    await userEvent.click(busy)

    await waitFor(() => expect(create.requests).toHaveLength(1))
    expect(await bodyOf(create.requests[0]!)).toEqual({
      ip: '203.0.113.50',
      reason: 'Floods the quote form',
      endsAt: '2026-12-20T09:00:00.000Z',
    })
    release()
  })
})

describe('BlockDialog errors (spec M7-09 Error behavior)', () => {
  it.each(['This address cannot be blocked', 'This address is already blocked'])(
    'shows "%s" under the IP and stays open',
    async (message) => {
      showDialog({ ip: '10.0.0.1', answer: () => apiError(409, message) })
      await userEvent.type(reasonBox(), 'Testing')

      await userEvent.click(blockButton())

      expect(await within(dialog()).findByText(message)).toBeInTheDocument()
      expect(ipBox()).toHaveAttribute('aria-invalid', 'true')
    },
  )

  it("puts the API's field messages under their fields", async () => {
    showDialog({
      ip: '203.0.113.50',
      answer: () => apiError(400, 'Validation failed', [{ field: 'reason', message: 'reason is too long' }]),
    })
    await userEvent.type(reasonBox(), 'Testing')

    await userEvent.click(blockButton())

    expect(await within(dialog()).findByText('reason is too long')).toBeInTheDocument()
  })

  it('keeps the form and says so when the network fails', async () => {
    showDialog({ ip: '203.0.113.50', answer: () => HttpResponse.error() })
    await userEvent.type(reasonBox(), 'Testing')

    await userEvent.click(blockButton())

    expect(
      await within(dialog()).findByText('We could not block this address. Check your connection and try again.'),
    ).toBeInTheDocument()
    expect(reasonBox()).toHaveValue('Testing')
  })
})
