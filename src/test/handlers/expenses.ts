import { HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { type Answer, recorded } from './admin-trips'
import { PHOTO_HOST, STORAGE_URL } from './photos'
import { RUN_ID, RUN_NUMBER } from './trip-runs'

type Schemas = components['schemas']
type Category = Schemas['ExpenseCategoryDto']
type Expense = Schemas['ExpenseDto']
type CreateExpense = Schemas['CreateExpenseDto']

export const EXPENSE_ID = '8a4f5e6d-7c8b-4d9e-9f0a-2b3c4d5e6f7a'
/** Usman Tariq (operations), who added the sample expenses. */
export const USMAN_ID = '0b9d4c1e-5f3a-4a2b-9c7d-1e2f3a4b5c6d'
const USMAN = { id: USMAN_ID, name: 'Usman Tariq', image: null }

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
  number: 'EX-2026-0009',
  tripRun: { id: RUN_ID, number: RUN_NUMBER, title: 'Hunza and Skardu family trip' },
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

const HINA = { id: '1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f', name: 'Hina Raza', image: null }
const byName = (name: string) => expenseCategories.find((item) => item.name === name)!

/** A saved expense on the Hunza run (spec M6-04, mockup `m6-02` Expenses). */
export const expense = (overrides: Partial<Expense> = {}): Expense => ({
  ...savedExpense({ amount: 5400, categoryId: byName('Fuel').id, paymentMethod: 'cash' }),
  ...overrides,
})

/** The mockup's rows, latest `spentAt` first as the API sorts them: two on Thursday, one on Wednesday. */
export const expenseRows: Expense[] = [
  expense({
    id: 'ex-lunch',
    number: 'EX-2026-0010',
    amount: 3200,
    category: byName('Meals'),
    spentAt: '2026-12-10T08:15:00.000Z',
    note: 'Lunch at Shangrila',
    addedBy: HINA,
  }),
  expense({ id: 'ex-fuel', spentAt: '2026-12-10T02:50:00.000Z', note: 'Diesel, Skardu', receiptUrl: RECEIPT_URL }),
  expense({
    id: 'ex-hotel',
    amount: 15000,
    category: byName('Accommodation'),
    paymentMethod: 'transaction',
    spentAt: '2026-12-09T16:10:00.000Z',
    note: 'Mashabrum Hotel, 2 rooms',
    addedBy: HINA,
  }),
]

/** `GET /admin/trip-runs/:id/expenses`: the rows as one page of 50. */
export const expenseListHandler = (
  answer: Answer = () => HttpResponse.json({ data: expenseRows, meta: { page: 1, pageSize: 50, total: 3 } }),
) => recorded('get', '/api/v1/admin/trip-runs/:id/expenses', answer)

export const archiveExpenseHandler = (answer: Answer = () => new HttpResponse(null, { status: 204 })) =>
  recorded('delete', '/api/v1/admin/expenses/:id', answer)

/** Every category, with Porter turned off (mockup `m6-02` Manage categories). */
export const allExpenseCategories: Category[] = [
  ...expenseCategories.slice(0, 6),
  { id: 'cat-porter', name: 'Porter', isActive: false },
  ...expenseCategories.slice(6),
]

export const allCategoriesHandler = (answer: Answer = () => HttpResponse.json({ data: allExpenseCategories })) =>
  recorded('get', '/api/v1/admin/expense-categories', answer)

/** `POST /admin/expense-categories`: the new active category. */
export const createCategoryHandler = (
  answer: Answer = async (request) => {
    const { name } = (await request.json()) as { name: string }
    return HttpResponse.json({ id: 'cat-new', name, isActive: true }, { status: 201 })
  },
) => recorded('post', '/api/v1/admin/expense-categories', answer)

/** `PATCH /admin/expense-categories/:id`: the category with the sent change. */
export const updateCategoryHandler = (
  answer: Answer = async (request) => {
    const id = new URL(request.url).pathname.split('/').at(-1)!
    const found = allExpenseCategories.find((item) => item.id === id)!
    return HttpResponse.json({ ...found, ...((await request.json()) as Partial<Category>) })
  },
) => recorded('patch', '/api/v1/admin/expense-categories/:id', answer)

/** The mockup's fuel expense (`m6-03` edit and read views): added December 10th, 2026, 7:52 AM, with its receipt. */
export const fuelExpense = (overrides: Partial<Expense> = {}): Expense =>
  expense({ ...expenseRows[1], createdAt: '2026-12-10T02:52:00.000Z', ...overrides })

/** `GET /admin/expenses/:id`: the fuel expense (spec M6-04b). */
export const getExpenseHandler = (answer: Answer = () => HttpResponse.json(fuelExpense())) =>
  recorded('get', '/api/v1/admin/expenses/:id', answer)

/** `PATCH /admin/expenses/:id`: the fuel expense with the sent fields (spec M6-04b AC-8). */
export const updateExpenseHandler = (
  answer: Answer = async (request) => {
    const body = (await request.json()) as Partial<Expense> & { categoryId?: string }
    const found = expenseCategories.find((item) => item.id === body.categoryId)
    return HttpResponse.json({ ...fuelExpense(), ...body, ...(found && { category: found }) })
  },
) => recorded('patch', '/api/v1/admin/expenses/:id', answer)

/** Where the signed link points: the private bucket, which the website's photo resizing does not know (spec M9-09). */
export const PRIVATE_RECEIPT_LINK = 'https://private-bucket.example.test/receipt.jpg?signature=one'

/** `GET /admin/expenses/:id/receipt`: the 5-minute link (spec M9-09). */
export const openReceiptHandler = (
  answer: Answer = () => HttpResponse.json({ url: PRIVATE_RECEIPT_LINK, expiresAt: '2026-12-10T10:25:00.000Z' }),
) => recorded('get', '/api/v1/admin/expenses/:id/receipt', answer)
