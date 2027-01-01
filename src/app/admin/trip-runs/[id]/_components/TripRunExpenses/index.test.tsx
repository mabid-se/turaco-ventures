import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import type { Role } from '@/lib/auth'
import { type ExpenseFilters, NO_EXPENSE_FILTERS } from '@/lib/expenses'
import {
  allCategoriesHandler,
  archiveExpenseHandler,
  expenseListHandler,
  expenseRows,
  openReceiptHandler,
  PRIVATE_RECEIPT_LINK,
  USMAN_ID,
} from '@/test/handlers/expenses'
import { apiFailure, tripRun } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import TripRunExpenses from '.'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

type Answer = (request: Request) => Response | Promise<Response>

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push: vi.fn() } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => toast.dismiss())

type Show = { role?: Role; answer?: Answer; filters?: ExpenseFilters; totals?: boolean }

const Harness = ({ role, initial, totals }: { role: Role; initial: ExpenseFilters; totals: boolean }) => {
  const [filters, setFilters] = useState(initial)
  return (
    <TripRunExpenses
      run={tripRun()}
      role={role}
      userId={USMAN_ID}
      totals={totals ? { expenseCount: 23, spent: 214350 } : null}
      filters={filters}
      onFiltersChange={setFilters}
      today="2026-12-10"
    />
  )
}

function showExpenses({ role = 'accounts', answer, filters = NO_EXPENSE_FILTERS, totals = true }: Show = {}) {
  const list = expenseListHandler(answer)
  const categories = allCategoriesHandler()
  server.use(list.handler, categories.handler)
  renderWithQuery(
    <>
      <Harness role={role} initial={filters} totals={totals} />
      <Toaster />
    </>,
  )
  return { list, categories }
}

const queryOf = (request: Request) => Object.fromEntries(new URL(request.url).searchParams)
const day = (date: string) => within(screen.getByRole('list', { name: `Expenses on ${date}` }))
const empty = () => HttpResponse.json({ data: [], meta: { page: 1, pageSize: 50, total: 0 } })

describe('TripRunExpenses, the days and rows (spec M6-04 AC-2, AC-3)', () => {
  it('reads the whole run as the headline and lists the expenses by day, newest first', async () => {
    showExpenses()

    expect(await screen.findByRole('heading', { name: 'Thursday, December 10th, 2026 · Today' })).toBeInTheDocument()
    expect(screen.getByText('23 expenses · PKR 214,350')).toBeInTheDocument()
    const headings = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
    expect(headings).toEqual(['Thursday, December 10th, 2026 · Today', 'Wednesday, December 9th, 2026'])
    expect(day('December 10th, 2026').getAllByRole('listitem')).toHaveLength(2)
  })

  it('shows the time, category, method, note, who added it and the amount', async () => {
    showExpenses()

    await screen.findByRole('list', { name: 'Expenses on December 9th, 2026' })
    const hotel = within(day('December 9th, 2026').getByRole('listitem'))
    for (const text of ['9:10 PM', 'Accommodation', 'Transaction', 'Mashabrum Hotel, 2 rooms', 'Hina Raza']) {
      expect(hotel.getByText(text)).toBeInTheDocument()
    }
    expect(hotel.getByText('PKR 15,000')).toBeInTheDocument()
  })
})

describe('TripRunExpenses, filters and pages (spec M6-04 AC-4, AC-5)', () => {
  it('asks again for one category and one method, from page 1', async () => {
    const { list } = showExpenses({ filters: { ...NO_EXPENSE_FILTERS, page: 2 } })
    await screen.findByText('Diesel, Skardu')

    await userEvent.click(screen.getByRole('button', { name: 'Category' }))
    await userEvent.click(within(await screen.findByRole('listbox', { name: 'Categories' })).getByText('Fuel'))
    await waitFor(() => expect(queryOf(list.requests.at(-1)!)).toMatchObject({ categoryId: 'cat-fuel', page: '1' }))
    expect(screen.getByRole('button', { name: 'Category: Fuel' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Paid by' }))
    await userEvent.click(
      within(await screen.findByRole('listbox', { name: 'Payment methods' })).getByText('Transaction'),
    )
    await waitFor(() => expect(queryOf(list.requests.at(-1)!)).toMatchObject({ paymentMethod: 'transaction' }))
  })

  it('offers Today and Whole trip as dates, and clears every filter', async () => {
    const { list } = showExpenses({ filters: { ...NO_EXPENSE_FILTERS, method: 'cash' } })
    await screen.findByText('Diesel, Skardu')

    await userEvent.click(screen.getByRole('button', { name: /^Date/ }))
    await userEvent.click(await screen.findByRole('button', { name: 'Whole trip' }))
    await waitFor(() =>
      expect(queryOf(list.requests.at(-1)!)).toMatchObject({
        from: '2026-12-06',
        to: '2026-12-11',
        paymentMethod: 'cash',
      }),
    )
    // The panel stays open after a preset, as on the trip runs list.
    await userEvent.click(screen.getByRole('button', { name: 'Today' }))
    await waitFor(() => expect(queryOf(list.requests.at(-1)!)).toMatchObject({ from: '2026-12-10', to: '2026-12-10' }))

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    await waitFor(() => expect(queryOf(list.requests.at(-1)!)).toEqual({ page: '1', pageSize: '50' }))
  })

  it('pages through more than 50 expenses', async () => {
    const { list } = showExpenses({
      answer: () => HttpResponse.json({ data: expenseRows, meta: { page: 1, pageSize: 50, total: 64 } }),
    })

    expect(await screen.findByText('Showing 1 to 50 of 64')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    await waitFor(() => expect(queryOf(list.requests.at(-1)!)).toMatchObject({ page: '2' }))
  })
})

describe('TripRunExpenses, the receipt viewer (spec M6-04 AC-6)', () => {
  it('opens the photo full screen from the row; a row without a photo has no icon', async () => {
    showExpenses()
    server.use(openReceiptHandler().handler)

    await userEvent.click(await screen.findByRole('button', { name: 'View the receipt: Fuel, PKR 5,400' }))
    const viewer = within(await screen.findByRole('dialog', { name: 'Receipt: Fuel, PKR 5,400' }))
    expect(viewer.getByText('December 10th, 2026, 7:50 AM · Cash · Usman Tariq')).toBeInTheDocument()
    expect(await viewer.findByRole('img', { name: 'Receipt: Fuel, PKR 5,400' })).toHaveAttribute(
      'src',
      PRIVATE_RECEIPT_LINK,
    )
    expect(screen.queryByRole('button', { name: 'View the receipt: Meals, PKR 3,200' })).not.toBeInTheDocument()
  })
})

describe('TripRunExpenses, Archive (spec M6-04 AC-7)', () => {
  const openArchive = async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'Actions for Fuel, PKR 5,400' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Archive' }))
    return screen.findByRole('alertdialog', { name: 'Archive this expense?' })
  }

  it('archives once after the confirm, with a toast, and asks for the list again', async () => {
    const { list } = showExpenses()
    const answer = holdAnswer()
    const archive = archiveExpenseHandler(async () => {
      await answer.held
      return new HttpResponse(null, { status: 204 })
    })
    server.use(archive.handler)

    const dialog = within(await openArchive())
    expect(dialog.getByText('Fuel · PKR 5,400 · December 10th, 2026')).toBeInTheDocument()
    expect(
      dialog.getByText('It leaves the expenses list and the trip totals. This cannot be undone.'),
    ).toBeInTheDocument()
    await userEvent.click(dialog.getByRole('button', { name: 'Archive expense' }))
    expect(await dialog.findByRole('button', { name: 'Archiving…' })).toBeDisabled()
    answer.release()

    expect(await screen.findByText('Expense archived')).toBeInTheDocument()
    expect(screen.getByText('Fuel · PKR 5,400. The trip totals are updated.')).toBeInTheDocument()
    expect(archive.requests).toHaveLength(1)
    expect(new URL(archive.requests[0]!.url).pathname).toMatch(/\/expenses\/ex-fuel$/)
    await waitFor(() => expect(list.requests.length).toBeGreaterThan(1))
  })

  it('closes on Keep expense without archiving', async () => {
    showExpenses()
    const archive = archiveExpenseHandler()
    server.use(archive.handler)

    const dialog = within(await openArchive())
    await userEvent.click(dialog.getByRole('button', { name: 'Keep expense' }))

    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(archive.requests).toHaveLength(0)
  })

  it('says an expense already gone is not found, and asks for the list again', async () => {
    const { list } = showExpenses()
    server.use(archiveExpenseHandler(() => apiFailure(404, 'Expense not found')).handler)

    const dialog = within(await openArchive())
    await userEvent.click(dialog.getByRole('button', { name: 'Archive expense' }))

    expect(await dialog.findByText('Expense not found')).toBeInTheDocument()
    await waitFor(() => expect(list.requests.length).toBeGreaterThan(1))
  })

  it('keeps the dialog open when the server cannot be reached', async () => {
    showExpenses()
    server.use(archiveExpenseHandler(() => HttpResponse.error()).handler)

    const dialog = within(await openArchive())
    await userEvent.click(dialog.getByRole('button', { name: 'Archive expense' }))

    expect(await dialog.findByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
  })
})

describe('TripRunExpenses, who sees what (spec M6-04 AC-10)', () => {
  it.each(['super_admin', 'accounts'] as const)('gives %s the row actions and Manage categories', async (role) => {
    showExpenses({ role })

    expect(await screen.findByRole('button', { name: 'Actions for Fuel, PKR 5,400' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Manage categories' })).toBeInTheDocument()
  })

  it('hides Manage categories from admin and operations', async () => {
    showExpenses({ role: 'admin' })

    await screen.findByText('Diesel, Skardu')
    expect(screen.getByRole('button', { name: 'View the receipt: Fuel, PKR 5,400' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Manage categories' })).not.toBeInTheDocument()
  })

  it('tells operations not on the run who can add them (spec M6-09 AC-8)', async () => {
    showExpenses({ role: 'operations', answer: () => apiFailure(403, 'You are not assigned to this trip run') })

    expect(await screen.findByRole('heading', { name: 'You are not assigned to this trip run' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Operations see and add expenses only on the trip runs they work on. Ask the super admin or someone on this run to add you.',
      ),
    ).toBeInTheDocument()
  })
})

describe('TripRunExpenses, the row menu (spec M6-04b AC-1)', () => {
  const menuOf = async (name: string) => {
    await userEvent.click(await screen.findByRole('button', { name: `Actions for ${name}` }))
    const menu = await screen.findByRole('menu')
    return within(menu)
      .getAllByRole('menuitem')
      .map((item) => [item.textContent, item.getAttribute('href')])
  }
  const LUNCH = 'EX-2026-0010'
  const FUEL = 'EX-2026-0009'
  const view = (id: string) => [`View`, `/admin/trip-runs/TR-2026-0004/expenses/${id}`]
  const edit = (id: string) => [`Edit`, `/admin/trip-runs/TR-2026-0004/expenses/${id}/edit`]

  it.each(['super_admin', 'accounts'] as const)('gives %s View, Edit and Archive on every row', async (role) => {
    showExpenses({ role })

    expect(await menuOf('Meals, PKR 3,200')).toEqual([view(LUNCH), edit(LUNCH), ['Archive', null]])
  })

  it('gives admin View only', async () => {
    showExpenses({ role: 'admin' })

    expect(await menuOf('Fuel, PKR 5,400')).toEqual([view(FUEL)])
  })

  it('gives operations Edit only on the rows it added (Q3 A)', async () => {
    showExpenses({ role: 'operations' })

    expect(await menuOf('Fuel, PKR 5,400')).toEqual([view(FUEL), edit(FUEL)])
    await userEvent.keyboard('{Escape}')
    expect(await menuOf('Meals, PKR 3,200')).toEqual([view(LUNCH)])
  })
})

describe('TripRunExpenses, loading, empty and error (spec M6-04 Error behavior)', () => {
  it('shows skeleton rows while loading', async () => {
    const answer = holdAnswer()
    showExpenses({
      answer: async () => {
        await answer.held
        return empty()
      },
    })

    expect(await screen.findByRole('status', { name: 'Loading the expenses' })).toHaveAttribute('aria-busy', 'true')
    answer.release()
  })

  it('says there are none yet, with Add expense for those who add', async () => {
    showExpenses({ answer: empty })

    expect(await screen.findByText('No expenses yet')).toBeInTheDocument()
    expect(
      screen.getByText('Add each expense on the trip, with a photo of the receipt. They show here by day.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Add expense' })).toHaveAttribute(
      'href',
      '/admin/trip-runs/TR-2026-0004/expenses/new',
    )
  })

  it('offers admin no Add expense when there are none', async () => {
    showExpenses({ role: 'admin', answer: empty })

    await screen.findByText('No expenses yet')
    expect(screen.queryByRole('link', { name: 'Add expense' })).not.toBeInTheDocument()
  })

  it('says no expense matches the filters', async () => {
    showExpenses({ answer: empty, filters: { ...NO_EXPENSE_FILTERS, method: 'transaction' } })

    expect(await screen.findByText('No expenses match')).toBeInTheDocument()
    expect(screen.getByText('Try another category, method or date, or clear the filters.')).toBeInTheDocument()
  })

  it('offers Try again when the list fails', async () => {
    let failing = true
    showExpenses({ answer: () => (failing ? HttpResponse.error() : empty()) })

    expect(await screen.findByText('We could not load the expenses')).toBeInTheDocument()
    expect(screen.getByText('We could not reach the server. Please try again in a minute.')).toBeInTheDocument()
    failing = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('No expenses yet')).toBeInTheDocument()
  })
})
