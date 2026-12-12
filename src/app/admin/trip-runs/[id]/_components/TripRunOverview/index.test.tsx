import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import type { TripRunSummaryState } from '@/hooks/use-trip-runs'
import type { components } from '@/lib/api/generated/schema'
import { operationsSummary, tripRunSummary } from '@/test/handlers/trip-runs'

import TripRunOverview from '.'

type Summary = components['schemas']['TripRunSummaryDto']

const showOverview = (state: TripRunSummaryState, quotationNumber: string | null = 'QT-2026-0031') =>
  render(<TripRunOverview summary={state} quotationNumber={quotationNumber} />)

const showSummary = (overrides: Partial<Summary> = {}, quotationNumber?: string | null) =>
  showOverview({ status: 'ready', summary: tripRunSummary(overrides), retry: vi.fn() }, quotationNumber)

const card = (name: string) => within(screen.getByRole('region', { name }))
const quotation = () => within(screen.getByRole('region', { name: 'Against the quotation' }))
/** Expected, balance due and expected profit, in that order. */
const figures = () =>
  quotation()
    .getAllByRole('definition')
    .map((figure) => figure.textContent)

describe('TripRunOverview, the summary cards (spec M6-02 AC-2, AC-3)', () => {
  it('shows received, spent and profit with their counts', () => {
    showSummary()

    expect(card('Received').getByText('PKR 300,000')).toBeInTheDocument()
    expect(card('Received').getByText('2 payments')).toBeInTheDocument()
    expect(card('Spent').getByText('PKR 214,350')).toBeInTheDocument()
    expect(card('Spent').getByText('23 expenses')).toBeInTheDocument()
    expect(card('Profit').getByText('PKR 85,650')).toHaveAttribute('data-tone', 'profit')
    expect(card('Profit').getByText('Received minus spent')).toBeInTheDocument()
  })

  it('says when there are no payments or expenses yet', () => {
    showSummary({ paymentCount: 0, received: 0, expenseCount: 0, spent: 0, profit: 0, spentByCategory: [] })

    expect(card('Received').getByText('No payments yet')).toBeInTheDocument()
    expect(card('Spent').getByText('No expenses yet')).toBeInTheDocument()
    expect(card('Profit').getByText('PKR 0')).toHaveAttribute('data-tone', 'profit')
  })

  it('calls a negative profit a loss', () => {
    showSummary({ received: 120000, paymentCount: 1, profit: -94350 })

    expect(screen.queryByRole('region', { name: 'Profit' })).not.toBeInTheDocument()
    expect(card('Loss').getByText('- PKR 94,350')).toHaveAttribute('data-tone', 'loss')
  })
})

describe('TripRunOverview, against the quotation (spec M6-02 AC-4, AC-5)', () => {
  it('shows the expected total, the balance due and the expected profit', () => {
    showSummary()

    for (const term of ['Expected (QT-2026-0031 total)', 'Balance due', 'Expected profit']) {
      expect(quotation().getByText(term)).toBeInTheDocument()
    }
    // The note belongs to the figure it explains, inside its <dd> (spec M7-01 AC-4: a <dl> holds only dt and dd).
    expect(figures()).toEqual(['PKR 486,000', 'PKR 186,000', 'PKR 271,650Expected minus spent'])
    expect(quotation().getAllByRole('definition')[2]).toContainElement(quotation().getByText('Expected minus spent'))
  })

  it.each([0, -5000])('reads "Fully paid" when the balance due is %s', (balanceDue) => {
    showSummary({ balanceDue })

    expect(figures()[1]).toBe('Fully paid')
  })

  it('explains a run without a quotation, with no figures', () => {
    showSummary({ expected: null, balanceDue: null, expectedProfit: null }, null)

    expect(
      quotation().getByText(
        'This run has no quotation, so there is no expected total, balance due or expected profit.',
      ),
    ).toBeInTheDocument()
    expect(quotation().queryByText('Balance due')).not.toBeInTheDocument()
  })
})

describe('TripRunOverview, spent by category (spec M6-02 AC-6, AC-7)', () => {
  it("lists the categories in the API's order with counts, amounts and the inactive mark", () => {
    showSummary()

    const rows = within(screen.getByRole('list', { name: 'Spent by category' })).getAllByRole('listitem')
    expect(rows).toHaveLength(8)
    expect(rows[0]).toHaveTextContent('Accommodation6 expensesPKR 96,000')
    expect(rows[5]).toHaveTextContent('Activities1 expensePKR 4,500')
    expect(rows[7]).toHaveTextContent('PorterNot in use1 expensePKR 1,400')
    expect(screen.getByText('Highest first')).toBeInTheDocument()
  })

  it('says when no expenses are recorded yet', () => {
    showSummary({ expenseCount: 0, spent: 0, spentByCategory: [] })

    expect(screen.queryByRole('list', { name: 'Spent by category' })).not.toBeInTheDocument()
    expect(screen.getByText('No expenses recorded yet')).toBeInTheDocument()
    expect(screen.getByText('Expenses added on the trip show here by category.')).toBeInTheDocument()
  })
})

describe('TripRunOverview, operations (spec M6-02 AC-8, AC-9)', () => {
  it('shows operations its spending only', () => {
    showOverview({ status: 'ready', summary: operationsSummary(), retry: vi.fn() })

    expect(card('Spent').getByText('PKR 214,350')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Spent by category' })).toBeInTheDocument()
    for (const name of ['Received', 'Profit', 'Loss', 'Against the quotation']) {
      expect(screen.queryByRole('region', { name })).not.toBeInTheDocument()
    }
    expect(screen.getByText('Money received, the balance and profit are for accounts and admins.')).toBeInTheDocument()
  })

  it("shows the API's message on a run operations is not assigned to", () => {
    showOverview({ status: 'forbidden', message: 'You are not assigned to this trip run', retry: vi.fn() })

    expect(screen.getByText('You are not assigned to this trip run')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Spent' })).not.toBeInTheDocument()
  })
})

describe('TripRunOverview, loading and errors (spec M6-02 Error behavior)', () => {
  it('shows skeletons while the figures load', () => {
    showOverview({ status: 'loading', retry: vi.fn() })

    expect(screen.getByRole('region', { name: 'Loading the figures' })).toHaveAttribute('aria-busy', 'true')
  })

  it('offers Try again when the figures fail', async () => {
    const retry = vi.fn()
    showOverview({ status: 'error', retry })

    expect(screen.getByText('We could not load the figures')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalledOnce()
  })
})
