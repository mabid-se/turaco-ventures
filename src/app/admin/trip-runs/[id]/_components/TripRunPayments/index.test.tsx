import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import type { components } from '@/lib/api/generated/schema'
import { PART_PAID, payment, paymentList, paymentListHandler, paymentRows } from '@/test/handlers/payments'
import { apiFailure, tripRun } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import TripRunPayments from '.'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))
vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)

type Answer = (request: Request) => Response | Promise<Response>
type Run = components['schemas']['TripRunDto']

const Harness = ({ role, run }: { role: Role; run: Run }) => {
  const [page, setPage] = useState(1)
  return <TripRunPayments run={run} role={role} page={page} onPageChange={setPage} />
}

function showPayments({
  role = 'accounts',
  answer,
  run = tripRun(),
}: { role?: Role; answer?: Answer; run?: Run } = {}) {
  const list = paymentListHandler(answer)
  server.use(list.handler)
  renderWithQuery(<Harness role={role} run={run} />)
  return { list }
}

const answerWith =
  (...args: Parameters<typeof paymentList>) =>
  () =>
    HttpResponse.json(paymentList(...args))
const card = (name: string) => within(screen.getByRole('region', { name }))
const queryOf = (request: Request) => Object.fromEntries(new URL(request.url).searchParams)

describe('TripRunPayments, the totals (spec M6-05 AC-2)', () => {
  it('shows the expected total, what was received and the balance due', async () => {
    showPayments()

    await screen.findByRole('table', { name: 'Payments, newest first' })
    expect(screen.getByText('2 payments', { selector: 'strong' })).toBeInTheDocument()
    expect(card('Expected').getByText('PKR 486,000')).toBeInTheDocument()
    expect(card('Expected').getByText('The QT-2026-0031 total')).toBeInTheDocument()
    expect(card('Received').getByText('PKR 300,000')).toBeInTheDocument()
    expect(card('Received').getByText('2 payments')).toBeInTheDocument()
    expect(card('Balance due').getByText('PKR 186,000')).toBeInTheDocument()
    expect(card('Balance due').getByText('Expected minus received')).toBeInTheDocument()
  })

  it('says a run paid in full has nothing left to pay', async () => {
    showPayments({ answer: answerWith(paymentRows, { expected: 486000, received: 486000, balanceDue: 0 }) })

    expect(await screen.findByText('Fully paid')).toBeInTheDocument()
    expect(card('Balance due').getByText('Nothing left to pay')).toBeInTheDocument()
  })

  it('names the extra amount of an overpaid run (Q2 B)', async () => {
    showPayments({ answer: answerWith(paymentRows, { expected: 486000, received: 491000, balanceDue: -5000 }) })

    expect(await screen.findByText('Fully paid')).toBeInTheDocument()
    expect(card('Balance due').getByText('PKR 5,000 above the expected total')).toBeInTheDocument()
  })

  it('says a run from scratch has no expected total', async () => {
    showPayments({
      run: tripRun({ quotation: null }),
      answer: answerWith(paymentRows, { expected: null, received: 300000, balanceDue: null }),
    })

    expect(await screen.findByText('No quotation')).toBeInTheDocument()
    expect(card('Expected').getByText('This run started from scratch')).toBeInTheDocument()
    expect(card('Balance due').getByText('None')).toBeInTheDocument()
    expect(card('Balance due').getByText('There is no expected total')).toBeInTheDocument()
  })
})

describe('TripRunPayments, the list (spec M6-05 AC-3)', () => {
  it('lists the payments newest first in a table, with None for no reference', async () => {
    showPayments({ answer: answerWith([payment({ reference: null }), paymentRows[1]!]) })

    const table = within(await screen.findByRole('table', { name: 'Payments, newest first' }))
    const cells = (row: number) => {
      const line = within(table.getAllByRole('row')[row]!)
      return [line.getByRole('rowheader'), ...line.getAllByRole('cell')].map((cell) => cell.textContent)
    }
    expect(cells(1).slice(0, 6)).toEqual([
      'RC-2026-0052',
      'December 6th, 2026',
      'Cash',
      'None',
      'Hina Raza',
      'PKR 100,000',
    ])
    expect(cells(2).slice(0, 6)).toEqual([
      'RC-2026-0041',
      'November 29th, 2026',
      'Bank transfer',
      'TRX-88213',
      'Hina Raza',
      'PKR 200,000',
    ])
    expect(
      screen.getByText(
        'Each receipt number is given once and never changes, even when the payment is edited or archived.',
      ),
    ).toBeInTheDocument()
  })

  it('shows a card per payment for phones', async () => {
    showPayments()

    const cards = within(await screen.findByRole('list', { name: 'Payments, newest first' }))
    expect(cards.getAllByRole('listitem')).toHaveLength(2)
    expect(cards.getByText('December 6th, 2026 · Mobile wallet')).toBeInTheDocument()
    expect(cards.getByText('Reference: EP-730412 · Hina Raza')).toBeInTheDocument()
  })

  it('pages through more than 50 payments', async () => {
    const { list } = showPayments({ answer: answerWith(paymentRows, PART_PAID, 64) })

    expect(await screen.findByText('Showing 1 to 50 of 64')).toBeInTheDocument()
    expect(queryOf(list.requests[0]!)).toEqual({ page: '1', pageSize: '50' })
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    await waitFor(() => expect(queryOf(list.requests.at(-1)!)).toMatchObject({ page: '2' }))
  })
})

describe('TripRunPayments, who may act (spec M6-05 AC-4)', () => {
  const menuOf = async (receipt: string) => {
    await userEvent.click((await screen.findAllByRole('button', { name: `Actions for ${receipt}` }))[0]!)
    return within(await screen.findByRole('menu'))
      .getAllByRole('menuitem')
      .map((item) => item.textContent)
  }

  it.each(['super_admin', 'accounts'] as const)('gives %s every action and Record payment', async (role) => {
    showPayments({ role })

    expect(await menuOf('RC-2026-0052')).toEqual(['Download receipt', 'WhatsApp text', 'Edit', 'Archive'])
    expect(screen.getByRole('button', { name: 'Record payment' })).toBeInTheDocument()
  })

  it.each(['admin', 'sales'] as const)('gives %s the receipt and the text only', async (role) => {
    showPayments({ role })

    expect(await menuOf('RC-2026-0052')).toEqual(['Download receipt', 'WhatsApp text'])
    expect(screen.queryByRole('button', { name: 'Record payment' })).not.toBeInTheDocument()
  })
})

describe('TripRunPayments, loading, empty and error (spec M6-05 Error behavior)', () => {
  it('shows skeletons while loading', async () => {
    const hold = holdAnswer()
    showPayments({
      answer: async () => {
        await hold.held
        return HttpResponse.json(paymentList())
      },
    })

    expect(await screen.findByRole('region', { name: 'Loading the payments' })).toHaveAttribute('aria-busy', 'true')
    hold.release()
    expect(await screen.findByRole('table', { name: 'Payments, newest first' })).toBeInTheDocument()
  })

  it('says there are none yet, with Record payment for those who record', async () => {
    showPayments({ answer: answerWith([], { expected: 486000, received: 0, balanceDue: 486000 }) })

    expect(await screen.findByRole('heading', { name: 'No payments yet' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Record each payment from the customer. Each gets a receipt number, a PDF receipt and a WhatsApp text.',
      ),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Record payment' })).toHaveLength(2)
  })

  it('offers admin no Record payment when there are none', async () => {
    showPayments({ role: 'admin', answer: answerWith([], { expected: null, received: 0, balanceDue: null }) })

    expect(await screen.findByRole('heading', { name: 'No payments yet' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Record payment' })).not.toBeInTheDocument()
  })

  it('offers Try again when the list fails', async () => {
    let failing = true
    showPayments({ answer: () => (failing ? HttpResponse.error() : HttpResponse.json(paymentList())) })

    expect(await screen.findByText('We could not load the payments')).toBeInTheDocument()
    failing = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('table', { name: 'Payments, newest first' })).toBeInTheDocument()
  })

  it('says the run is not found when the API answers 404 (sales, another lead)', async () => {
    showPayments({ role: 'sales', answer: () => apiFailure(404, 'Trip run not found') })

    expect(await screen.findByRole('heading', { name: 'Trip run not found' })).toBeInTheDocument()
  })
})
