import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import { paymentListHandler, paymentRows, updatePaymentHandler } from '@/test/handlers/payments'
import { apiFailure, tripRun } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import TripRunPayments from '.'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

type Answer = (request: Request) => Response | Promise<Response>

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-10T10:20:00.000Z'))
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => {
  toast.dismiss()
  vi.useRealTimers()
})

function showEdit(answer?: Answer) {
  const update = updatePaymentHandler(answer)
  const list = paymentListHandler()
  server.use(update.handler, list.handler)
  renderWithQuery(
    <>
      <TripRunPayments run={tripRun()} role="super_admin" page={1} onPageChange={vi.fn()} />
      <Toaster />
    </>,
  )
  return { update, list }
}

const open = async () => {
  await userEvent.click((await screen.findAllByRole('button', { name: 'Actions for RC-2026-0052' }))[0]!)
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }))
  return screen.findByRole('dialog', { name: 'Edit payment RC-2026-0052' })
}

describe('EditPayment (spec M6-05 AC-7)', () => {
  it('fills the form with the saved payment, and says the number never changes', async () => {
    showEdit()
    const dialog = within(await open())

    expect(dialog.getByText('The receipt number never changes.')).toBeInTheDocument()
    expect(dialog.getByRole('textbox', { name: 'Amount' })).toHaveValue('100000')
    expect(dialog.getByRole('button', { name: 'Mobile wallet' })).toHaveAttribute('aria-pressed', 'true')
    expect(dialog.getByRole('button', { name: 'Paid on' })).toHaveTextContent('December 6th, 2026')
    expect(dialog.getByLabelText(/^Time/)).toHaveValue('11:30')
    expect(dialog.getByRole('textbox', { name: 'Reference (optional)' })).toHaveValue('EP-730412')
    expect(dialog.getByText('42 / 500')).toBeInTheDocument()
  })

  it('saves once, clears emptied fields with null, closes, and shows the toast', async () => {
    const { update, list } = showEdit()
    const dialog = within(await open())

    await userEvent.clear(dialog.getByRole('textbox', { name: 'Reference (optional)' }))
    await userEvent.clear(dialog.getByRole('textbox', { name: 'Note (optional)' }))
    await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Payment updated')).toBeInTheDocument()
    expect(screen.getByText('RC-2026-0052 · PKR 100,000. The totals are updated.')).toBeInTheDocument()
    expect(update.requests).toHaveLength(1)
    expect(await update.requests[0]!.clone().json()).toEqual({
      amount: 100000,
      method: 'mobile_wallet',
      paidAt: paymentRows[0]!.paidAt,
      reference: null,
      note: null,
    })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(list.requests.length).toBeGreaterThan(1))
  })

  it('says a payment archived meanwhile is not found, in the dialog', async () => {
    showEdit(() => apiFailure(404, 'Payment not found'))
    const dialog = within(await open())

    await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))

    expect(await dialog.findByText('Payment not found')).toBeInTheDocument()
  })

  it('closes on Cancel without saving', async () => {
    const { update } = showEdit(() => HttpResponse.json(paymentRows[0]))
    const dialog = within(await open())

    await userEvent.click(dialog.getByRole('button', { name: 'Cancel' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(update.requests).toHaveLength(0)
  })
})
