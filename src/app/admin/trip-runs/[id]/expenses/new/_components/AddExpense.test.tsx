import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/app/_components/ui/sonner'
import type { Role } from '@/lib/auth'
import {
  createExpenseHandler,
  expenseCategories,
  expenseCategoriesHandler,
  RECEIPT_URL,
  receiptFile,
  receiptLinkHandler,
  savedAnswer,
} from '@/test/handlers/expenses'
import { storageHandlers } from '@/test/handlers/photos'
import { apiFailure, RUN_ID, tripRunHandler } from '@/test/handlers/trip-runs'
import { server } from '@/test/msw/server'
import { CatchInstallOffer, offerInstall } from '@/test/install-offer'
import { holdAnswer, renderWithQuery } from '@/test/render'

import AddExpense from './AddExpense'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

type Answer = (request: Request) => Response | Promise<Response>

const push = vi.fn()
const replace = vi.fn()
beforeEach(() => {
  // Sonner's toast buttons capture the pointer, which jsdom lacks.
  Element.prototype.setPointerCapture = vi.fn()
  Element.prototype.releasePointerCapture = vi.fn()
  vi.useFakeTimers({ toFake: ['Date'] })
  // Thursday, December 10th, 2026, 3:20 PM in Pakistan, as the mockup.
  vi.setSystemTime(new Date('2026-12-10T10:20:00.000Z'))
  push.mockReset()
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace, push } as unknown as ReturnType<typeof useRouter>)
})
afterEach(() => {
  toast.dismiss()
  vi.useRealTimers()
})

type ShowForm = { role?: Role; run?: Answer; categories?: Answer; save?: Answer }

function showForm({ role = 'operations', run, categories, save }: ShowForm = {}) {
  const get = tripRunHandler(run)
  const list = expenseCategoriesHandler(categories)
  const create = createExpenseHandler(save)
  server.use(get.handler, list.handler, create.handler)
  const view = renderWithQuery(
    <>
      <CatchInstallOffer />
      <AddExpense id={RUN_ID} role={role} />
      <Toaster />
    </>,
  )
  return { get, list, create, ...view }
}

const form = () => within(screen.getByRole('form', { name: 'Add expense' }))
/** The form once the run has loaded. */
const loadedForm = async () => within(await screen.findByRole('form', { name: 'Add expense' }))
const amount = () => form().getByRole('textbox', { name: 'Amount' })
const bodyOf = async (requests: Request[]) => (await requests.at(-1)!.clone().json()) as Record<string, unknown>

async function chooseCategory(name: string) {
  await userEvent.click(form().getByRole('combobox', { name: 'Category' }))
  await userEvent.click(await screen.findByRole('option', { name }))
}

async function fillValid() {
  await userEvent.type(await screen.findByRole('textbox', { name: 'Amount' }), '4500')
  await chooseCategory('Fuel')
}

describe('AddExpense, the header and defaults (spec M6-03 AC-2)', () => {
  it('shows the run, focuses the amount, and starts with Cash, today and now', async () => {
    showForm()

    expect(await screen.findByRole('heading', { level: 1, name: 'Add expense' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Hunza and Skardu family trip' })).toHaveAttribute(
      'href',
      '/admin/trip-runs/TR-2026-0004',
    )
    expect(screen.getByText('Ongoing')).toBeInTheDocument()
    expect(screen.getByText('December 6th to 11th, 2026 · 6 people')).toBeInTheDocument()
    await waitFor(() => expect(amount()).toHaveFocus())
    expect(amount()).toHaveAttribute('inputmode', 'numeric')
    expect(form().getByRole('button', { name: 'Cash' })).toHaveAttribute('aria-pressed', 'true')
    expect(form().getByRole('button', { name: 'Date' })).toHaveTextContent('December 10th, 2026')
    expect(form().getByLabelText(/^Time/)).toHaveValue('15:20')
  })

  it('shows "Trip run not found" when the run is gone', async () => {
    showForm({ run: () => apiFailure(404, 'Trip run not found') })

    expect(await screen.findByRole('heading', { name: 'Trip run not found' })).toBeInTheDocument()
  })
})

describe('AddExpense, the fields (spec M6-03 AC-3 to AC-6)', () => {
  it('asks for an amount and a category on Save', async () => {
    const { create } = showForm()

    await userEvent.type(await screen.findByRole('textbox', { name: 'Amount' }), '45.5')
    await userEvent.click(form().getByRole('button', { name: 'Save expense' }))

    expect(await form().findByText('Enter an amount from PKR 1 to PKR 10,000,000.')).toBeInTheDocument()
    expect(form().getByText('Choose an active expense category')).toBeInTheDocument()
    expect(create.requests).toHaveLength(0)
  })

  it('lists the active categories with a search', async () => {
    const { list } = showForm()

    await userEvent.click(await (await loadedForm()).findByRole('combobox', { name: 'Category' }))

    expect(await screen.findAllByRole('option')).toHaveLength(expenseCategories.length)
    expect(new URL(list.requests[0]!.url).searchParams.get('active')).toBe('true')
    await userEvent.type(screen.getByPlaceholderText('Search category'), 'zzz')
    expect(screen.getByText('No matches')).toBeInTheDocument()
  })

  it('fills the category and the note from a quick-add chip, both still editable', async () => {
    showForm()

    await userEvent.click(await (await loadedForm()).findByRole('button', { name: 'Breakfast' }))

    expect(form().getByRole('button', { name: 'Breakfast' })).toHaveAttribute('aria-pressed', 'true')
    expect(form().getByRole('combobox', { name: 'Category' })).toHaveTextContent('Meals')
    const note = form().getByRole('textbox', { name: 'Note (optional)' })
    expect(note).toHaveValue('Breakfast')
    await userEvent.type(note, ' at Karimabad')
    expect(note).toHaveValue('Breakfast at Karimabad')
    expect(form().getByRole('button', { name: 'Breakfast' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('hides a chip whose category is not in the active list (Q3 A)', async () => {
    showForm({
      categories: () => HttpResponse.json({ data: expenseCategories.filter((item) => item.name !== 'Toll') }),
    })

    expect(await (await loadedForm()).findByRole('button', { name: 'Fuel' })).toBeInTheDocument()
    expect(form().queryByRole('button', { name: 'Toll' })).not.toBeInTheDocument()
  })

  it('refuses a time in the future, and keeps the note to 500 characters', async () => {
    showForm()
    await fillValid()

    const time = form().getByLabelText(/^Time/)
    await userEvent.clear(time)
    await userEvent.type(time, '16:00')
    const note = form().getByRole('textbox', { name: 'Note (optional)' })
    await userEvent.click(note)
    await userEvent.paste('a'.repeat(510))
    await userEvent.click(form().getByRole('button', { name: 'Save expense' }))

    expect(await form().findByText('The time cannot be in the future.')).toBeInTheDocument()
    expect(note).toHaveValue('a'.repeat(500))
    expect(form().getByText('500 / 500')).toBeInTheDocument()
  })
})

describe('AddExpense, Save (spec M6-03 AC-10)', () => {
  it('saves once, clears the form and shows the toast from the answer', async () => {
    const { held, release } = holdAnswer()
    const { create } = showForm({
      save: async (request) => {
        await held
        return savedAnswer(request)
      },
    })
    await fillValid()
    await userEvent.click(form().getByRole('button', { name: 'Fuel' }))

    await userEvent.click(form().getByRole('button', { name: 'Save expense' }))
    expect(await form().findByRole('button', { name: 'Saving…' })).toBeDisabled()
    release()

    expect(await screen.findByText('Expense saved')).toBeInTheDocument()
    expect(screen.getByText('PKR 4,500 · Fuel · Cash')).toBeInTheDocument()
    expect(create.requests).toHaveLength(1)
    expect(await bodyOf(create.requests)).toEqual({
      amount: 4500,
      categoryId: 'cat-fuel',
      paymentMethod: 'cash',
      spentAt: '2026-12-10T10:20:00.000Z',
      note: 'Diesel',
    })
    expect(amount()).toHaveValue('')
    expect(form().getByRole('combobox', { name: 'Category' })).toHaveTextContent('Choose a category')
  })

  it("marks the run's figures and expense lists as stale after a save", async () => {
    const { client } = showForm({ role: 'accounts' })
    const summaryKey = ['admin', 'trip-runs', RUN_ID, 'summary']
    const expensesKey = ['admin', 'trip-runs', RUN_ID, 'expenses', { page: 1 }]
    client.setQueryData(summaryKey, {})
    client.setQueryData(expensesKey, {})
    await fillValid()
    await userEvent.click(form().getByRole('button', { name: 'Save expense' }))
    await screen.findByText('Expense saved')

    expect(client.getQueryState(summaryKey)?.isInvalidated).toBe(true)
    expect(client.getQueryState(expensesKey)?.isInvalidated).toBe(true)
  })

  it('offers "Add another", which focuses the amount', async () => {
    showForm()
    await fillValid()
    await userEvent.click(form().getByRole('button', { name: 'Save expense' }))

    await userEvent.click(await screen.findByRole('button', { name: 'Add another' }))
    await waitFor(() => expect(amount()).toHaveFocus())
  })

  it('offers "Back to the trip run"', async () => {
    showForm()
    await fillValid()
    await userEvent.click(form().getByRole('button', { name: 'Save expense' }))

    await userEvent.click(await screen.findByRole('button', { name: 'Back to the trip run' }))
    expect(push).toHaveBeenCalledWith('/admin/trip-runs/TR-2026-0004')
  })
})

describe('AddExpense, the receipt photo (spec M6-03 AC-7, AC-8)', () => {
  it('waits for a photo still uploading (Q1 A), and Save works again once it is cancelled', async () => {
    const { held, release } = holdAnswer()
    server.use(
      receiptLinkHandler(async () => {
        await held
        return HttpResponse.json({ uploadUrl: 'https://x', fileUrl: RECEIPT_URL }, { status: 201 })
      }).handler,
    )
    showForm()
    await fillValid()

    await userEvent.upload(form().getByLabelText('Take photo'), receiptFile())

    const save = form().getByRole('button', { name: 'Save expense' })
    expect(save).toBeDisabled()
    expect(save).toHaveAccessibleDescription('Wait for the photo or cancel it.')
    await userEvent.click(form().getByRole('button', { name: 'Cancel upload' }))
    release()
    expect(form().getByRole('button', { name: 'Save expense' })).toBeEnabled()
  })

  it('sends the uploaded photo with the expense, then clears it', async () => {
    server.use(receiptLinkHandler().handler, ...storageHandlers().handlers)
    const { create } = showForm()
    await fillValid()

    await userEvent.upload(form().getByLabelText('From gallery'), receiptFile())
    expect(await form().findByText('Receipt added')).toBeInTheDocument()
    await userEvent.click(form().getByRole('button', { name: 'Save expense' }))

    expect(await screen.findByText('Expense saved')).toBeInTheDocument()
    expect(await bodyOf(create.requests)).toMatchObject({ receiptUrl: RECEIPT_URL })
    expect(form().queryByText('Receipt added')).not.toBeInTheDocument()
  })
})

describe('AddExpense, errors (spec M6-03 Error behavior)', () => {
  it("shows the API's field errors under their fields", async () => {
    showForm({
      save: () =>
        apiFailure(400, 'Check the marked fields.', [
          { field: 'categoryId', message: 'Choose an active expense category' },
        ]),
    })
    await fillValid()
    await userEvent.click(form().getByRole('button', { name: 'Save expense' }))

    expect(await form().findByText('Choose an active expense category')).toBeInTheDocument()
    expect(form().getByRole('combobox', { name: 'Category' })).toHaveAttribute('aria-invalid', 'true')
  })

  it("shows the API's 403 at the top of the form", async () => {
    showForm({ save: () => apiFailure(403, 'You are not assigned to this trip run') })
    await fillValid()
    await userEvent.click(form().getByRole('button', { name: 'Save expense' }))

    expect(await form().findByRole('alert')).toHaveTextContent('You are not assigned to this trip run')
  })

  it('keeps what was typed when the server cannot be reached, and tries again', async () => {
    let failing = true
    const { create } = showForm({
      save: (request) => (failing ? HttpResponse.error() : savedAnswer(request)),
    })
    await fillValid()
    await userEvent.click(form().getByRole('button', { name: 'Save expense' }))

    expect(await form().findByRole('alert')).toHaveTextContent(
      'We could not reach the server. Please try again in a minute. What you typed is kept.',
    )
    expect(amount()).toHaveValue('4500')
    failing = false
    await userEvent.click(form().getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Expense saved')).toBeInTheDocument()
    expect(create.requests).toHaveLength(2)
  })

  it('offers Try again when the categories do not load', async () => {
    let failing = true
    showForm({
      categories: () =>
        failing ? HttpResponse.json({}, { status: 500 }) : HttpResponse.json({ data: expenseCategories }),
    })

    expect(await (await loadedForm()).findByText('We could not load the categories')).toBeInTheDocument()
    failing = false
    await userEvent.click(form().getByRole('button', { name: 'Try again' }))
    expect(await form().findByRole('combobox', { name: 'Category' })).toBeInTheDocument()
  })
})

describe('AddExpense, who may add (spec M6-03 AC-11)', () => {
  it.each([
    ['admin', 'Admins read expenses but do not add them. Super admins, accounts and operations add expenses.'],
    ['sales', 'Sales do not see expenses. They are for super admins, admins, accounts and operations.'],
  ] as const)('shows %s a note instead of the form', async (role, text) => {
    const { list } = showForm({ role })

    expect(await screen.findByText(text)).toBeInTheDocument()
    expect(screen.queryByRole('form', { name: 'Add expense' })).not.toBeInTheDocument()
    expect(list.requests).toHaveLength(0)
  })
})

describe('AddExpense, the install banner (spec M6-07 AC-4, AC-7)', () => {
  afterEach(() => localStorage.clear())

  const banner = () => screen.queryByRole('region', { name: 'Install the app' })

  it.each(['super_admin', 'accounts', 'operations'] as const)(
    'offers the install above the form for %s',
    async (role) => {
      showForm({ role })
      offerInstall()

      await loadedForm()
      expect(banner()).toBeInTheDocument()
      expect(banner()!.compareDocumentPosition(form().getByRole('textbox', { name: 'Amount' }))).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
    },
  )

  it.each(['admin', 'sales'] as const)('never offers it to %s, who add no expenses', async (role) => {
    showForm({ role })
    offerInstall()

    expect(await screen.findByRole('heading', { name: 'Add expense' })).toBeInTheDocument()
    expect(banner()).not.toBeInTheDocument()
  })

  it('does not offer it while the trip run loads', () => {
    showForm()
    offerInstall()

    expect(screen.getByRole('region', { name: 'Loading the trip run' })).toBeInTheDocument()
    expect(banner()).not.toBeInTheDocument()
  })
})
