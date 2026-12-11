import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import {
  createPaymentHandler,
  paymentList,
  paymentListHandler,
  paymentRows,
  paymentTextHandler,
} from '@/test/handlers/payments'
import { apiFailure, tripRun } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import TripRunPayments from '.'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

type Answer = (request: Request) => Response | Promise<Response>

beforeEach(() => {
  // Thursday, December 10th, 2026, 3:20 PM in Pakistan, as the mockup.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-10T10:20:00.000Z'))
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => {
  toast.dismiss()
  vi.useRealTimers()
})

/** The list answers part paid first, then fully paid once a payment was recorded. */
function showRecord(answer?: Answer) {
  const create = createPaymentHandler(answer)
  let recorded = false
  const list = paymentListHandler(() =>
    HttpResponse.json(
      recorded
        ? paymentList(paymentRows, { expected: 486000, received: 486000, balanceDue: 0 })
        : paymentList(paymentRows),
    ),
  )
  server.use(create.handler, list.handler, paymentTextHandler().handler)
  renderWithQuery(
    <>
      <TripRunPayments run={tripRun()} role="accounts" page={1} onPageChange={vi.fn()} />
      <Toaster />
    </>,
  )
  return { create, list, markRecorded: () => (recorded = true) }
}

const open = async () => {
  await userEvent.click(await screen.findByRole('button', { name: 'Record payment' }))
  return screen.findByRole('dialog', { name: 'Record payment' })
}
const bodyOf = async (requests: Request[]) => (await requests.at(-1)!.clone().json()) as Record<string, unknown>

describe('RecordPayment, the form (spec M6-05 AC-5)', () => {
  it('names the run and the balance, and starts with Cash, today and now', async () => {
    showRecord()
    const dialog = within(await open())

    expect(dialog.getByText('Hunza and Skardu family trip · Farhan Malik')).toBeInTheDocument()
    expect(
      dialog.getByText('Balance due now: PKR 186,000. The receipt number is given when you save.'),
    ).toBeInTheDocument()
    expect(dialog.getByRole('button', { name: 'Cash' })).toHaveAttribute('aria-pressed', 'true')
    expect(dialog.getByRole('button', { name: 'Paid on' })).toHaveTextContent('December 10th, 2026')
    expect(dialog.getByLabelText(/^Time/)).toHaveValue('15:20')
    expect(dialog.getByText('For staff only; never on the receipt or the WhatsApp text.')).toBeInTheDocument()
    expect(dialog.getByText('0 / 500')).toBeInTheDocument()
  })

  it('checks the amount and the time before sending anything', async () => {
    const { create } = showRecord()
    const dialog = within(await open())

    const time = dialog.getByLabelText(/^Time/)
    await userEvent.clear(time)
    await userEvent.type(time, '16:00')
    await userEvent.click(dialog.getByRole('button', { name: 'Record payment' }))

    expect(await dialog.findByText('Enter an amount from PKR 1 to PKR 10,000,000.')).toBeInTheDocument()
    expect(dialog.getByText('The time cannot be in the future.')).toBeInTheDocument()
    expect(create.requests).toHaveLength(0)
  })
})

describe('RecordPayment, saving (spec M6-05 AC-6, Q1 A)', () => {
  it('saves once, then shows the receipt number, the line and the balance now', async () => {
    const hold = holdAnswer()
    const { create, list, markRecorded } = showRecord(async (request) => {
      await hold.held
      markRecorded()
      const body = (await request.json()) as Record<string, unknown>
      return HttpResponse.json(
        { ...paymentRows[0], id: 'pay-58', receiptNumber: 'RC-2026-0058', ...body, reference: null, note: null },
        { status: 201 },
      )
    })
    const dialog = within(await open())

    await userEvent.type(dialog.getByRole('textbox', { name: 'Amount' }), '186,000')
    await userEvent.click(dialog.getByRole('button', { name: 'Bank transfer' }))
    await userEvent.type(dialog.getByRole('textbox', { name: 'Reference (optional)' }), 'TRX-99120')
    await userEvent.click(dialog.getByRole('button', { name: 'Record payment' }))
    const saving = await dialog.findByRole('button', { name: 'Saving…' })
    expect(saving).toBeDisabled()
    await userEvent.click(saving)
    hold.release()

    expect(await dialog.findByText('Payment recorded')).toBeInTheDocument()
    expect(dialog.getByText('RC-2026-0058')).toBeInTheDocument()
    expect(
      await dialog.findByText('PKR 186,000 · Bank transfer · December 10th, 2026. The run is now fully paid.'),
    ).toBeInTheDocument()
    expect(create.requests).toHaveLength(1)
    expect(await bodyOf(create.requests)).toEqual({
      amount: 186000,
      method: 'bank_transfer',
      paidAt: '2026-12-10T10:20:00.000Z',
      reference: 'TRX-99120',
    })
    expect(list.requests.length).toBeGreaterThan(1)
    expect(dialog.getByRole('button', { name: 'Download receipt' })).toBeInTheDocument()

    await userEvent.click(dialog.getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('opens the WhatsApp text of the new payment', async () => {
    const { markRecorded } = showRecord(async (request) => {
      markRecorded()
      const body = (await request.json()) as Record<string, unknown>
      return HttpResponse.json({ ...paymentRows[0], ...body, reference: null, note: null }, { status: 201 })
    })
    const dialog = within(await open())

    await userEvent.type(dialog.getByRole('textbox', { name: 'Amount' }), '186000')
    await userEvent.click(dialog.getByRole('button', { name: 'Record payment' }))
    await userEvent.click(await dialog.findByRole('button', { name: 'WhatsApp text' }))

    expect(await screen.findByRole('dialog', { name: 'WhatsApp text' })).toBeInTheDocument()
  })
})

describe('RecordPayment, refusals (spec M6-05 Error behavior)', () => {
  it("shows the API's field error under its field", async () => {
    showRecord(() =>
      apiFailure(400, 'Check the marked fields.', [{ field: 'paidAt', message: 'paidAt cannot be in the future' }]),
    )
    const dialog = within(await open())

    await userEvent.type(dialog.getByRole('textbox', { name: 'Amount' }), '5000')
    await userEvent.click(dialog.getByRole('button', { name: 'Record payment' }))

    expect(await dialog.findByText('paidAt cannot be in the future')).toBeInTheDocument()
  })

  it('keeps what was typed when the server cannot be reached', async () => {
    showRecord(() => HttpResponse.error())
    const dialog = within(await open())

    await userEvent.type(dialog.getByRole('textbox', { name: 'Amount' }), '5000')
    await userEvent.click(dialog.getByRole('button', { name: 'Record payment' }))

    expect(await dialog.findByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
    expect(dialog.getByRole('textbox', { name: 'Amount' })).toHaveValue('5000')
  })

  it('shows a 403 at the top of the form', async () => {
    showRecord(() => apiFailure(403, 'You do not have permission to do this'))
    const dialog = within(await open())

    await userEvent.type(dialog.getByRole('textbox', { name: 'Amount' }), '5000')
    await userEvent.click(dialog.getByRole('button', { name: 'Record payment' }))

    expect(await dialog.findByText('You do not have permission to do this')).toBeInTheDocument()
  })
})
