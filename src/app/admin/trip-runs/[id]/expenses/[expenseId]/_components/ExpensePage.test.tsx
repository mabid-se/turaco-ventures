import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Role } from '@/lib/auth'
import { expenseCategoriesHandler, fuelExpense, getExpenseHandler, USMAN_ID } from '@/test/handlers/expenses'
import { apiFailure, RUN_ID } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import ExpensePage from './ExpensePage'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

type Answer = (request: Request) => Response | Promise<Response>
type Show = { role?: Role; userId?: string; mode?: 'read' | 'edit'; answer?: Answer }

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
  vi.useFakeTimers({ toFake: ['Date'] })
  // Thursday, December 10th, 2026, 3:20 PM in Pakistan, as the mockup.
  vi.setSystemTime(new Date('2026-12-10T10:20:00.000Z'))
})
afterEach(() => vi.useRealTimers())

function show({ role = 'accounts', userId = USMAN_ID, mode = 'read', answer }: Show = {}) {
  const get = getExpenseHandler(answer)
  server.use(get.handler, expenseCategoriesHandler().handler)
  renderWithQuery(<ExpensePage runId={RUN_ID} expenseId={fuelExpense().id} role={role} userId={userId} mode={mode} />)
  return { get }
}

const editForm = () => screen.queryByRole('form', { name: 'Edit expense' })

describe('ExpensePage, the header (spec M6-04b AC-2, AC-5)', () => {
  it('reads the run, "Expense" with Read only, and who added it when', async () => {
    show({ role: 'admin' })

    expect(await screen.findByRole('heading', { level: 1, name: 'Expense Read only' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Hunza and Skardu family trip' })).toHaveAttribute(
      'href',
      '/admin/trip-runs/TR-2026-0004?tab=expenses',
    )
    expect(screen.getByText('Added by Usman Tariq on December 10th, 2026, 7:52 AM')).toBeInTheDocument()
  })

  it('reads "Edit expense" over the form for accounts', async () => {
    show({ mode: 'edit' })

    expect(await screen.findByRole('heading', { level: 1, name: 'Edit expense' })).toBeInTheDocument()
    expect(editForm()).toBeInTheDocument()
  })
})

describe('ExpensePage, read or edit (spec M6-04b AC-6, Authorization)', () => {
  it('shows admin the read view on the edit page', async () => {
    show({ role: 'admin', mode: 'edit' })

    expect(await screen.findByRole('heading', { level: 1, name: 'Expense Read only' })).toBeInTheDocument()
    expect(editForm()).not.toBeInTheDocument()
  })

  it('gives operations the form on its own expense, with its window', async () => {
    show({ role: 'operations', mode: 'edit' })

    expect(await screen.findByRole('form', { name: 'Edit expense' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'You can edit this until December 12th, 2026, 11:59 PM. After that it is read only; accounts can still change it.',
      ),
    ).toBeInTheDocument()
  })

  it('shows operations the read view once its window has closed', async () => {
    vi.setSystemTime(new Date('2026-12-13T09:00:00.000Z'))
    show({ role: 'operations', mode: 'edit' })

    expect(await screen.findByText('Expenses can be edited until 24 hours after the trip ends')).toBeInTheDocument()
    expect(editForm()).not.toBeInTheDocument()
  })

  it("shows operations the read view of someone else's expense", async () => {
    show({ role: 'operations', userId: 'hina', mode: 'edit' })

    expect(await screen.findByRole('heading', { level: 1, name: 'Expense Read only' })).toBeInTheDocument()
    expect(editForm()).not.toBeInTheDocument()
  })

  it('shows sales its note without asking for the expense', async () => {
    const { get } = show({ role: 'sales', mode: 'edit' })

    expect(
      await screen.findByText('Sales do not see expenses. They are for super admins, admins, accounts and operations.'),
    ).toBeInTheDocument()
    expect(get.requests).toHaveLength(0)
  })
})

describe('ExpensePage, loading and errors (spec M6-04b Error behavior)', () => {
  it('shows a skeleton while loading', async () => {
    const { held, release } = holdAnswer()
    show({
      answer: async () => {
        await held
        return HttpResponse.json(fuelExpense())
      },
    })

    expect(await screen.findByRole('region', { name: 'Loading the expense' })).toHaveAttribute('aria-busy', 'true')
    release()
    expect(await screen.findByText('PKR 5,400')).toBeInTheDocument()
  })

  it.each([
    ['a 404', () => apiFailure(404, 'Expense not found')],
    [
      "another run's expense",
      () => HttpResponse.json(fuelExpense({ tripRun: { id: 'other-run', number: 'TR-2026-0009', title: 'Swat' } })),
    ],
  ])('says the expense is not found for %s', async (_case, answer) => {
    show({ answer })

    expect(await screen.findByRole('heading', { name: 'Expense not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the trip run' })).toHaveAttribute(
      'href',
      `/admin/trip-runs/${RUN_ID}?tab=expenses`,
    )
  })

  it('tells operations not on the run that it is not theirs', async () => {
    show({ role: 'operations', answer: () => apiFailure(403, 'You are not assigned to this trip run') })

    expect(await screen.findByRole('heading', { name: 'You are not assigned to this trip run' })).toBeInTheDocument()
  })

  it('offers Try again when the expense does not load', async () => {
    vi.useRealTimers()
    let failing = true
    show({ answer: () => (failing ? HttpResponse.json({}, { status: 500 }) : HttpResponse.json(fuelExpense())) })

    expect(await screen.findByText('We could not load the expense')).toBeInTheDocument()
    failing = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('PKR 5,400')).toBeInTheDocument()
  })
})
