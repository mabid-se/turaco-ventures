import { HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { type Answer, recorded } from './admin-trips'
import { PHOTO_HOST, STORAGE_URL } from './photos'
import { RUN_ID } from './trip-runs'

type Schemas = components['schemas']
type Category = Schemas['ExpenseCategoryDto']
type Expense = Schemas['ExpenseDto']
type CreateExpense = Schemas['CreateExpenseDto']

export const EXPENSE_ID = '8a4f5e6d-7c8b-4d9e-9f0a-2b3c4d5e6f7a'
const USMAN = { id: '0b9d4c1e-5f3a-4a2b-9c7d-1e2f3a4b5c6d', name: 'Usman Tariq', image: null }

/** Where a receipt photo is served from once uploaded (API M6-02 AC-9: the `expense` folder). */
export const RECEIPT_URL = `${PHOTO_HOST}/expense/2026/receipt.jpg`

const category = (name: string): Category => ({
  id: `cat-${name.toLowerCase().replace(' ', '-')}`,
  name,
  isActive: true,
})

/** The ten default categories by name (API M6-02 AC-1). */
export const expenseCategories: Category[] = [
  'Accommodation',
  'Activities',
  'Entry tickets',
  'Fuel',
  'Meals',
  'Miscellaneous',
  'Parking',
  'Tips',
  'Toll',
  'Vehicle rent',
].map(category)

export const expenseCategoriesHandler = (answer: Answer = () => HttpResponse.json({ data: expenseCategories })) =>
  recorded('get', '/api/v1/admin/expense-categories', answer)

/** The expense the API saves from a create body. */
export const savedExpense = (body: CreateExpense): Expense => ({
  id: EXPENSE_ID,
  tripRun: { id: RUN_ID, title: 'Hunza and Skardu family trip' },
  amount: body.amount,
  category: expenseCategories.find((item) => item.id === body.categoryId) ?? category('Fuel'),
  paymentMethod: body.paymentMethod,
  spentAt: body.spentAt ?? '2026-12-10T10:20:00.000Z',
  note: body.note ?? null,
  receiptUrl: body.receiptUrl ?? null,
  addedBy: USMAN,
  editableUntil: '2026-12-12T18:59:59.999Z',
  createdAt: '2026-12-10T10:20:00.000Z',
  updatedAt: '2026-12-10T10:20:00.000Z',
})

/** The saved expense, answered as `POST /admin/trip-runs/:id/expenses` does. */
export const savedAnswer = async (request: Request) =>
  HttpResponse.json(savedExpense((await request.json()) as CreateExpense), { status: 201 })

/** `POST /admin/trip-runs/:id/expenses`: the saved expense, from the sent fields. */
export const createExpenseHandler = (answer: Answer = savedAnswer) =>
  recorded('post', '/api/v1/admin/trip-runs/:id/expenses', answer)

/** `POST /admin/expenses/receipt-upload`: the signed link to the storage bucket and the photo's address. */
export const receiptLinkHandler = (
  answer: Answer = () =>
    HttpResponse.json(
      { uploadUrl: STORAGE_URL, fileUrl: RECEIPT_URL, expiresAt: '2026-12-10T10:25:00.000Z' },
      { status: 201 },
    ),
) => recorded('post', '/api/v1/admin/expenses/receipt-upload', answer)

/** A receipt photo as a phone camera names it. */
export const receiptFile = (bytes = 812_000, type = 'image/jpeg') =>
  new File([new Uint8Array(bytes)], 'IMG_20261210_1518.jpg', { type })
