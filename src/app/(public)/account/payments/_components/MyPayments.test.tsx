import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { cashPayment, myPaymentsHandler, serverError, walletPayment } from '@/test/handlers/account'
import { page } from '@/test/handlers/staff'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import MyPayments from './MyPayments'

vi.mock('next/navigation', () => ({ useRouter: vi.fn(), usePathname: () => '/account/payments' }))
const push = vi.fn()
beforeEach(() => {
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ push, replace: vi.fn(), refresh: vi.fn() } as unknown as ReturnType<
    typeof useRouter
  >)
})

const FOUR = [
  walletPayment(),
  walletPayment({ id: 'p2', receiptNumber: 'RC-2026-0041', method: 'bank_transfer', reference: 'TRX-88213' }),
  cashPayment(),
  cashPayment({ id: 'p4', receiptNumber: 'RC-2026-0018', method: 'cheque', reference: 'CHQ-1' }),
]
const answer = (rows = FOUR, meta = {}) => myPaymentsHandler(() => HttpResponse.json(page(rows, meta)))

describe('MyPayments (spec M5-04)', () => {
  it('shows the count and a table row per payment, with its quotation or trip, method and reference (AC-1 to AC-3)', async () => {
    const payments = answer()
    server.use(payments.handler)

    renderWithQuery(<MyPayments page={1} />)

    expect(await screen.findByText('4 payments, newest first')).toBeInTheDocument()
    const table = within(screen.getByRole('table', { name: 'Your payments' }))
    expect(table.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual([
      'Receipt',
      'Paid on',
      'For',
      'Method',
      'Reference',
      'Amount',
      'Receipt PDF',
    ])
    const rows = table.getAllByRole('row')
    expect(rows[1]).toHaveTextContent('RC-2026-0047December 9th, 2026QT-2026-0019Mobile walletJC-552190PKR 31,500')
    expect(within(rows[1]!).getByRole('link', { name: 'QT-2026-0019' })).toHaveAttribute(
      'href',
      '/account/quotes/7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d',
    )
    expect(rows[2]).toHaveTextContent('Bank transfer')
    expect(rows[3]).toHaveTextContent('Skardu & ShangrilaCashNone')
    expect(within(rows[3]!).queryByRole('link')).not.toBeInTheDocument()
    expect(rows[4]).toHaveTextContent('Cheque')
    expect(within(rows[1]!).getByRole('button', { name: 'Download receipt RC-2026-0047' })).toBeEnabled()
    const query = new URL(payments.requests[0]!.url).searchParams
    expect([query.get('page'), query.get('pageSize')]).toEqual(['1', '20'])
  })

  it('shows each payment as a card for phones, without "None" (AC-1, AC-3)', async () => {
    server.use(answer().handler)

    renderWithQuery(<MyPayments page={1} />)

    const cards = within(await screen.findByRole('list', { name: 'Your payments' })).getAllByRole('listitem')
    expect(cards[0]).toHaveTextContent(
      'RC-2026-0047December 9th, 2026PKR 31,500For QT-2026-0019Mobile wallet · JC-552190',
    )
    expect(within(cards[0]!).getByRole('button', { name: 'Download receipt RC-2026-0047' })).toHaveTextContent(
      'Download receipt',
    )
    expect(cards[2]).toHaveTextContent('For Skardu & Shangrila')
    expect(cards[2]).not.toHaveTextContent('None')
  })

  it('reads "Other" for the other method', async () => {
    server.use(answer([walletPayment({ method: 'other' })]).handler)

    renderWithQuery(<MyPayments page={1} />)

    expect(await screen.findByRole('table', { name: 'Your payments' })).toHaveTextContent('Other')
    expect(screen.getByText('1 payment')).toBeInTheDocument()
  })

  it('shows where it is and moves pages through the URL (AC-6)', async () => {
    const payments = answer(FOUR, { page: 2, total: 24 })
    server.use(payments.handler)

    renderWithQuery(<MyPayments page={2} />)

    expect(await screen.findByText('Showing 21 to 24 of 24')).toBeInTheDocument()
    expect(new URL(payments.requests[0]!.url).searchParams.get('page')).toBe('2')
    await userEvent.click(screen.getByRole('button', { name: 'Page 1' }))
    expect(push).toHaveBeenCalledWith('/account/payments?page=1')
  })

  it('explains late bank transfers with a WhatsApp link (AC-7)', async () => {
    server.use(answer().handler)

    renderWithQuery(<MyPayments page={1} />)

    expect(
      await screen.findByText(
        /Paid by bank transfer and it is not here yet\? We record payments within a working day\./,
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ask on WhatsApp' })).toHaveAttribute(
      'href',
      expect.stringContaining('wa.me/923053554532'),
    )
  })

  it('points to the quotes when there are no payments yet (AC-8)', async () => {
    server.use(answer([]).handler)

    renderWithQuery(<MyPayments page={1} />)

    expect(await screen.findByRole('heading', { name: 'No payments yet' })).toBeInTheDocument()
    expect(screen.getByText('When we record a payment for your trip, its receipt shows up here.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See my quotes' })).toHaveAttribute('href', '/account/quotes')
  })

  it('shows skeleton rows while loading, then an error with Try again that asks again (AC-8)', async () => {
    let fail = true
    server.use(myPaymentsHandler(() => (fail ? serverError() : HttpResponse.json(page(FOUR)))).handler)

    renderWithQuery(<MyPayments page={1} />)

    expect(screen.getByRole('status', { name: 'Loading your payments' })).toBeInTheDocument()
    expect(await screen.findByText('We could not load your payments')).toBeInTheDocument()
    fail = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('4 payments, newest first')).toBeInTheDocument()
  })
})
