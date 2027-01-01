import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import { fuelExpense, openReceiptHandler, PRIVATE_RECEIPT_LINK, USMAN_ID } from '@/test/handlers/expenses'
import { server } from '@/test/msw/server'
import { renderWithQuery } from '@/test/render'

import ExpenseReadView from './ExpenseReadView'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  vi.useFakeTimers({ toFake: ['Date'] })
  // Thursday, December 10th, 2026, 3:20 PM in Pakistan, as the mockup.
  vi.setSystemTime(new Date('2026-12-10T10:20:00.000Z'))
})
afterEach(() => vi.useRealTimers())

const CLOSED = 'Expenses can be edited until 24 hours after the trip ends'
const ALWAYS = 'Super admins and accounts can always change an expense.'

function show(role: Role, expense = fuelExpense()) {
  renderWithQuery(<ExpenseReadView expense={expense} role={role} userId={USMAN_ID} />)
}

describe('ExpenseReadView, the details (spec M6-04b AC-2)', () => {
  it('reads the amount, category, method, time, who added it and the note', () => {
    show('admin')

    expect(screen.getByText('PKR 5,400')).toBeInTheDocument()
    const pairs = screen.getAllByRole('term').map((term) => [term.textContent, term.nextElementSibling?.textContent])
    expect(pairs).toEqual([
      ['Category', 'Fuel'],
      ['Paid by', 'Cash'],
      ['When', 'December 10th, 2026, 7:50 AM'],
      ['Added by', 'Usman Tariq'],
      ['Note', 'Diesel, Skardu'],
      ['Receipt', 'View receipt'],
    ])
    expect(screen.getByRole('link', { name: 'Back to the trip run' })).toHaveAttribute(
      'href',
      '/admin/trip-runs/TR-2026-0004?tab=expenses',
    )
  })

  it('leaves out an empty note', () => {
    show('admin', fuelExpense({ note: null }))

    expect(screen.queryByText('Note')).not.toBeInTheDocument()
  })
})

describe('ExpenseReadView, by role (spec M6-04b AC-3)', () => {
  it.each(['super_admin', 'accounts'] as const)('tells %s it can always change it, with Edit', (role) => {
    show(role)

    expect(screen.getByText(ALWAYS)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Edit' })).toHaveAttribute(
      'href',
      `/admin/trip-runs/TR-2026-0004/expenses/${fuelExpense().number}/edit`,
    )
  })

  it('tells operations when its window has closed', () => {
    vi.setSystemTime(new Date('2026-12-13T09:00:00.000Z'))
    show('operations')

    expect(screen.getByText(CLOSED)).toBeInTheDocument()
    expect(
      screen.getByText(
        'This one could be edited until December 12th, 2026, 11:59 PM. Ask accounts if it needs a change.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument()
  })

  it.each([
    ['admin', USMAN_ID],
    ['operations', 'hina'],
  ] as const)('shows %s the details only', (role, userId) => {
    renderWithQuery(<ExpenseReadView expense={fuelExpense()} role={role} userId={userId} />)

    expect(screen.queryByText(ALWAYS)).not.toBeInTheDocument()
    expect(screen.queryByText(CLOSED)).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument()
  })
})

describe('ExpenseReadView, the receipt (spec M6-04b AC-4)', () => {
  it('shows a button, no photo, and opens the receipt full screen (spec M9-09 AC-4)', async () => {
    vi.useRealTimers()
    const link = openReceiptHandler()
    server.use(link.handler)
    show('admin')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(link.requests).toHaveLength(0)

    await userEvent.click(screen.getByRole('button', { name: 'View receipt' }))

    const viewer = await screen.findByRole('dialog', { name: 'Receipt: Fuel, PKR 5,400' })
    expect(viewer).toHaveTextContent('December 10th, 2026, 7:50 AM · Cash · Usman Tariq')
    expect(await screen.findByRole('img', { name: 'Receipt: Fuel, PKR 5,400' })).toHaveAttribute(
      'src',
      PRIVATE_RECEIPT_LINK,
    )
  })

  it('says when there is no receipt photo', () => {
    show('admin', fuelExpense({ receiptUrl: null }))

    expect(screen.getByText('No receipt photo')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'View receipt' })).not.toBeInTheDocument()
  })
})
