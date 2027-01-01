import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import type { Role } from '@/lib/auth'
import type { Expense } from '@/lib/expenses'
import {
  archiveExpenseHandler,
  expenseCategoriesHandler,
  fuelExpense,
  openReceiptHandler,
  PRIVATE_RECEIPT_LINK,
  updateExpenseHandler,
} from '@/test/handlers/expenses'
import { apiFailure, RUN_ID } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { holdAnswer, renderWithQuery } from '@/test/render'

import EditExpenseForm from './EditExpenseForm'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

type Answer = (request: Request) => Response | Promise<Response>
type Show = { role?: Role; expense?: Expense; save?: Answer }

const push = vi.fn()
beforeEach(() => {
  // Sonner's toast buttons capture the pointer, which jsdom lacks.
  Element.prototype.setPointerCapture = vi.fn()
  Element.prototype.releasePointerCapture = vi.fn()
  vi.useFakeTimers({ toFake: ['Date'] })
  // Thursday, December 10th, 2026, 3:20 PM in Pakistan, as the mockup.
  vi.setSystemTime(new Date('2026-12-10T10:20:00.000Z'))
  push.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace: vi.fn(), push } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => {
  toast.dismiss()
  vi.useRealTimers()
})

function show({ role = 'accounts', expense = fuelExpense(), save }: Show = {}) {
  const update = updateExpenseHandler(save)
  const archive = archiveExpenseHandler()
  server.use(expenseCategoriesHandler().handler, update.handler, archive.handler)
  const view = renderWithQuery(
    <>
      <EditExpenseForm expense={expense} role={role} />
      <Toaster />
    </>,
  )
  return { update, archive, ...view }
}

const form = () => within(screen.getByRole('form', { name: 'Edit expense' }))
const bodyOf = async (requests: Request[]) => (await requests.at(-1)!.clone().json()) as Record<string, unknown>
const saveChanges = () => userEvent.click(form().getByRole('button', { name: 'Save changes' }))

describe('EditExpenseForm, filled in (spec M6-04b AC-5)', () => {
  it('fills the M6-03 form from the expense, without quick add', async () => {
    show()

    expect(form().getByRole('textbox', { name: 'Amount' })).toHaveValue('5400')
    await waitFor(() => expect(form().getByRole('combobox', { name: 'Category' })).toHaveTextContent('Fuel'))
    expect(form().getByRole('button', { name: 'Cash' })).toHaveAttribute('aria-pressed', 'true')
    expect(form().getByRole('textbox', { name: 'Note (optional)' })).toHaveValue('Diesel, Skardu')
    expect(form().queryByRole('group', { name: 'Quick add' })).not.toBeInTheDocument()
    expect(form().getByRole('button', { name: 'Save changes' })).toBeInTheDocument()
  })

  it('shows the saved photo, and "New photo" and "From gallery" once it is removed', async () => {
    show()

    expect(form().getByText('Receipt added')).toBeInTheDocument()
    expect(form().getByText('Added December 10th, 2026, 7:52 AM')).toBeInTheDocument()
    await userEvent.click(form().getByRole('button', { name: 'Remove the receipt photo' }))
    expect(form().getByText('New photo')).toBeInTheDocument()
    expect(form().getByText('From gallery')).toBeInTheDocument()
  })
})

describe('EditExpenseForm, the saved receipt (spec M9-09 AC-6)', () => {
  it('opens the saved photo through a fresh link', async () => {
    vi.useRealTimers()
    const link = openReceiptHandler()
    show()
    server.use(link.handler)

    await userEvent.click(form().getByRole('button', { name: 'View receipt' }))

    expect(await screen.findByRole('img', { name: 'Receipt photo' })).toHaveAttribute('src', PRIVATE_RECEIPT_LINK)
    expect(link.requests).toHaveLength(1)
  })

  it('sends the saved address back as the API gave it when the photo is not touched', async () => {
    const { update } = show()

    await saveChanges()

    await screen.findByText('Expense updated')
    expect((await bodyOf(update.requests)).receiptUrl).toBe(fuelExpense().receiptUrl)
  })
})

describe('EditExpenseForm, a category no longer in use (spec M6-04b AC-7)', () => {
  it('keeps Tips, marked "Not in use", and saves it unchanged', async () => {
    const tips = { id: 'cat-old-tips', name: 'Tips', isActive: false }
    const { update } = show({ expense: fuelExpense({ category: tips }) })

    expect(await form().findByRole('combobox', { name: 'Category' })).toHaveTextContent('Tips · Not in use')
    await saveChanges()

    await screen.findByText('Expense updated')
    expect(await bodyOf(update.requests)).toMatchObject({ categoryId: 'cat-old-tips' })
  })
})

describe('EditExpenseForm, Save changes (spec M6-04b AC-8)', () => {
  it('saves once, with a cleared note and photo as empty, and shows the toast from the answer', async () => {
    const { held, release } = holdAnswer()
    const { update } = show({
      save: async (request) => {
        await held
        const body = (await request.json()) as Partial<Expense>
        return HttpResponse.json(fuelExpense({ ...body, amount: 5600 }))
      },
    })
    const amount = form().getByRole('textbox', { name: 'Amount' })
    await userEvent.clear(amount)
    await userEvent.type(amount, '5600')
    await userEvent.clear(form().getByRole('textbox', { name: 'Note (optional)' }))
    await userEvent.click(form().getByRole('button', { name: 'Remove the receipt photo' }))

    await saveChanges()
    expect(await form().findByRole('button', { name: 'Saving…' })).toBeDisabled()
    release()

    expect(await screen.findByText('Expense updated')).toBeInTheDocument()
    expect(screen.getByText('PKR 5,600 · Fuel · Cash')).toBeInTheDocument()
    expect(update.requests).toHaveLength(1)
    expect(await bodyOf(update.requests)).toEqual({
      amount: 5600,
      categoryId: 'cat-fuel',
      paymentMethod: 'cash',
      spentAt: '2026-12-10T02:50:00.000Z',
      note: null,
      receiptUrl: null,
    })
    expect(form().getByRole('textbox', { name: 'Amount' })).toHaveValue('5600')
    await userEvent.click(screen.getByRole('button', { name: 'Back to the trip run' }))
    expect(push).toHaveBeenCalledWith('/admin/trip-runs/TR-2026-0004?tab=expenses')
  })

  it('marks the expense, its run figures and lists as stale after a save', async () => {
    const { client } = show()
    const keys = [
      ['admin', 'expenses', fuelExpense().id],
      ['admin', 'trip-runs', RUN_ID, 'summary'],
      ['admin', 'trip-runs', RUN_ID, 'expenses', { page: 1 }],
    ]
    for (const key of keys) client.setQueryData(key, {})
    await saveChanges()
    await screen.findByText('Expense updated')

    for (const key of keys) expect(client.getQueryState(key)?.isInvalidated).toBe(true)
  })
})

describe('EditExpenseForm, Archive (spec M6-04b AC-9)', () => {
  it('archives after the confirm and goes back to the Expenses tab', async () => {
    const { archive } = show()

    await userEvent.click(form().getByRole('button', { name: 'Archive expense' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Archive this expense?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive expense' }))

    expect(await screen.findByText('Expense archived')).toBeInTheDocument()
    expect(archive.requests).toHaveLength(1)
    expect(push).toHaveBeenCalledWith('/admin/trip-runs/TR-2026-0004?tab=expenses')
  })

  it('gives operations no Archive', () => {
    show({ role: 'operations' })

    expect(form().queryByRole('button', { name: 'Archive expense' })).not.toBeInTheDocument()
  })
})

describe('EditExpenseForm, refusals (spec M6-04b AC-10)', () => {
  it('shows a 400 under its field', async () => {
    show({
      save: () =>
        apiFailure(400, 'Validation failed', [{ field: 'categoryId', message: 'Choose an active expense category' }]),
    })
    await saveChanges()

    expect(await form().findByText('Choose an active expense category')).toBeInTheDocument()
    expect(form().queryByRole('alert')).not.toBeInTheDocument()
  })

  it.each([
    'You are not assigned to this trip run',
    'You can edit only the expenses you added',
    'Expenses can be edited until 24 hours after the trip ends',
  ])('shows the 403 "%s" at the top of the form', async (message) => {
    show({ role: 'operations', save: () => apiFailure(403, message) })
    await saveChanges()

    expect(await form().findByRole('alert')).toHaveTextContent(message)
  })

  it('keeps what was typed when the server cannot be reached', async () => {
    show({ save: () => HttpResponse.error() })
    await userEvent.type(form().getByRole('textbox', { name: 'Note (optional)' }), ', full tank')
    await saveChanges()

    expect(await form().findByRole('alert')).toHaveTextContent(
      'We could not reach the server. Please try again in a minute. What you typed is kept.',
    )
    expect(form().getByRole('textbox', { name: 'Note (optional)' })).toHaveValue('Diesel, Skardu, full tank')
  })
})
