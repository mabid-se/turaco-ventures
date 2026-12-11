import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import { fuelExpense, USMAN_ID } from '@/test/handlers/expenses'
import { RUN_ID } from '@/test/handlers/trip-runs'

import ExpenseReadView from './ExpenseReadView'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  // Thursday, December 10th, 2026, 3:20 PM in Pakistan, as the mockup.
  vi.setSystemTime(new Date('2026-12-10T10:20:00.000Z'))
})
afterEach(() => vi.useRealTimers())

const CLOSED = 'Expenses can be edited until 24 hours after the trip ends'
const ALWAYS = 'Super admins and accounts can always change an expense.'

function show(role: Role, expense = fuelExpense()) {
  render(<ExpenseReadView runId={RUN_ID} expense={expense} role={role} userId={USMAN_ID} />)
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
      ['Receipt', ''],
    ])
    expect(screen.getByRole('link', { name: 'Back to the trip run' })).toHaveAttribute(
      'href',
      `/admin/trip-runs/${RUN_ID}?tab=expenses`,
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
      `/admin/trip-runs/${RUN_ID}/expenses/${fuelExpense().id}/edit`,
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
    render(<ExpenseReadView runId={RUN_ID} expense={fuelExpense()} role={role} userId={userId} />)

    expect(screen.queryByText(ALWAYS)).not.toBeInTheDocument()
    expect(screen.queryByText(CLOSED)).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument()
  })
})

describe('ExpenseReadView, the receipt (spec M6-04b AC-4)', () => {
  it('opens the photo full screen from its thumbnail', async () => {
    vi.useRealTimers()
    show('admin')

    await userEvent.click(screen.getByRole('button', { name: 'View the receipt photo' }))

    const viewer = await screen.findByRole('dialog', { name: 'Receipt: Fuel, PKR 5,400' })
    expect(viewer).toHaveTextContent('December 10th, 2026, 7:50 AM · Cash · Usman Tariq')
  })

  it('says when there is no receipt photo', () => {
    show('admin', fuelExpense({ receiptUrl: null }))

    expect(screen.getByText('No receipt photo')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'View the receipt photo' })).not.toBeInTheDocument()
  })
})
