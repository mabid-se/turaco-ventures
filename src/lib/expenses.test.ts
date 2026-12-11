import { describe, expect, it } from 'vitest'

import type { components } from '@/lib/api/generated/schema'
import { expense, expenseRows } from '@/test/handlers/expenses'

import {
  archivedLine,
  archiveSummary,
  createExpenseBody,
  editableUntilText,
  editWindowOf,
  expenseDays,
  expenseDefaults,
  expenseFormValues,
  expenseLine,
  expenseListQuery,
  expenseName,
  type ExpenseFormInput,
  expenseSchema,
  isExpenseFiltered,
  NO_EXPENSE_FILTERS,
  parseExpenseFilters,
  photoSizeText,
  quickAddsFor,
  receiptDetails,
  receiptFileProblem,
  spentAtOf,
  tripRunSearch,
  tripRunTabOf,
  updateExpenseBody,
} from './expenses'

type Category = components['schemas']['ExpenseCategoryDto']
type Expense = components['schemas']['ExpenseDto']

/** Thursday, December 10th, 2026, 3:20 PM in Pakistan (10:20 UTC), the mockup's "today". */
const NOW = new Date('2026-12-10T10:20:00.000Z')

const valid = (overrides: Partial<ExpenseFormInput> = {}): ExpenseFormInput => ({
  ...expenseDefaults(NOW),
  amount: '4500',
  categoryId: 'cat-fuel',
  ...overrides,
})

const errorsOf = (input: ExpenseFormInput, now = NOW) => {
  const result = expenseSchema(now).safeParse(input)
  if (result.success) return {}
  return Object.fromEntries(result.error.issues.map((issue) => [issue.path.join('.'), issue.message]))
}

const category = (name: string, id = `cat-${name.toLowerCase()}`): Category => ({ id, name, isActive: true })

describe('expenseDefaults (spec M6-03 AC-2)', () => {
  it('starts with Cash, today and now on the Pakistan clock, and nothing else', () => {
    expect(expenseDefaults(NOW)).toEqual({
      amount: '',
      categoryId: '',
      paymentMethod: 'cash',
      date: '2026-12-10',
      time: '15:20',
      note: '',
      receiptUrl: '',
    })
  })

  it('uses the Pakistan date after 7 PM UTC', () => {
    expect(expenseDefaults(new Date('2026-12-10T19:30:00.000Z'))).toMatchObject({ date: '2026-12-11', time: '00:30' })
  })
})

describe('expenseSchema (spec M6-03 AC-3, AC-4, AC-6)', () => {
  it('accepts whole rupees from 1 to 10,000,000, with or without commas', () => {
    expect(errorsOf(valid({ amount: '1' }))).toEqual({})
    expect(errorsOf(valid({ amount: '10,000,000' }))).toEqual({})
    expect(expenseSchema(NOW).parse(valid({ amount: '5,400' })).amount).toBe(5400)
  })

  it.each(['', '0', '45.5', '10000001', 'abc', '-5'])('refuses the amount %j', (amount) => {
    expect(errorsOf(valid({ amount }))).toEqual({ amount: 'Enter an amount from PKR 1 to PKR 10,000,000.' })
  })

  it('asks for a category', () => {
    expect(errorsOf(valid({ categoryId: '' }))).toEqual({ categoryId: 'Choose an active expense category' })
  })

  it('refuses a time after now, and a later day', () => {
    expect(errorsOf(valid({ time: '15:21' }))).toEqual({ time: 'The time cannot be in the future.' })
    expect(errorsOf(valid({ date: '2026-12-11', time: '08:00' }))).toEqual({
      time: 'The time cannot be in the future.',
    })
    expect(errorsOf(valid({ date: '2026-12-09', time: '23:59' }))).toEqual({})
  })

  it('asks for the date and the time', () => {
    expect(errorsOf(valid({ date: '', time: '' }))).toEqual({ date: 'Choose the date', time: 'Enter the time' })
  })

  it('keeps the note to 500 characters', () => {
    expect(errorsOf(valid({ note: 'a'.repeat(500) }))).toEqual({})
    expect(errorsOf(valid({ note: 'a'.repeat(501) }))).toEqual({ note: 'Use 500 characters or fewer' })
  })
})

describe('spentAtOf (spec M6-03 Data and transaction behavior)', () => {
  it('sends the Pakistan date and time as UTC', () => {
    expect(spentAtOf('2026-12-10', '07:50')).toBe('2026-12-10T02:50:00.000Z')
    expect(spentAtOf('2026-12-11', '00:30')).toBe('2026-12-10T19:30:00.000Z')
  })
})

describe('createExpenseBody', () => {
  it('sends the amount as a number, the time as UTC, and leaves out an empty note and photo', () => {
    const values = expenseSchema(NOW).parse(valid({ amount: '4,500', time: '07:50' }))

    expect(createExpenseBody(values)).toEqual({
      amount: 4500,
      categoryId: 'cat-fuel',
      paymentMethod: 'cash',
      spentAt: '2026-12-10T02:50:00.000Z',
    })
  })

  it('sends a trimmed note and the receipt address', () => {
    const values = expenseSchema(NOW).parse(
      valid({ note: '  Diesel  ', receiptUrl: 'https://photos/expense/1.jpg', paymentMethod: 'transaction' }),
    )

    expect(createExpenseBody(values)).toMatchObject({
      note: 'Diesel',
      receiptUrl: 'https://photos/expense/1.jpg',
      paymentMethod: 'transaction',
    })
  })
})

describe('quickAddsFor (spec M6-03 AC-5, Q3 A)', () => {
  it('gives Toll, Fuel and Breakfast with their category id and note', () => {
    const chips = quickAddsFor([category('Fuel'), category('Meals'), category('Toll'), category('Tips')])

    expect(chips).toEqual([
      { label: 'Toll', categoryId: 'cat-toll', note: 'Motorway toll' },
      { label: 'Fuel', categoryId: 'cat-fuel', note: 'Diesel' },
      { label: 'Breakfast', categoryId: 'cat-meals', note: 'Breakfast' },
    ])
  })

  it('hides a chip whose category is renamed or not in the active list', () => {
    const chips = quickAddsFor([category('Petrol and diesel', 'cat-fuel'), category('meals')])

    expect(chips.map((chip) => chip.label)).toEqual(['Breakfast'])
  })
})

describe('expenseLine (spec M6-03 AC-10)', () => {
  it('reads "PKR 4,500 · Fuel · Cash" from the saved expense', () => {
    const saved = { amount: 4500, category: category('Fuel'), paymentMethod: 'cash' } as Expense

    expect(expenseLine(saved)).toBe('PKR 4,500 · Fuel · Cash')
    expect(expenseLine({ ...saved, paymentMethod: 'transaction' })).toBe('PKR 4,500 · Fuel · Transaction')
  })
})

describe('receiptFileProblem (spec M6-03 AC-7)', () => {
  const file = (type: string, bytes = 812_000) => new File([new Uint8Array(bytes)], 'IMG_20261210_1518.jpg', { type })

  it('takes a JPEG, PNG or WebP of up to 5 MB', () => {
    expect(receiptFileProblem(file('image/jpeg'))).toBeNull()
    expect(receiptFileProblem(file('image/webp', 5 * 1024 * 1024))).toBeNull()
  })

  it('refuses another type or a bigger file', () => {
    const problem = 'Use a JPEG, PNG or WebP photo of up to 5 MB.'
    expect(receiptFileProblem(file('image/heic'))).toBe(problem)
    expect(receiptFileProblem(file('image/png', 5 * 1024 * 1024 + 1))).toBe(problem)
  })
})

describe('photoSizeText (spec M6-03 AC-7)', () => {
  it('reads "812 KB" under a megabyte and "1.2 MB" above', () => {
    expect(photoSizeText(812_000)).toBe('812 KB')
    expect(photoSizeText(1_240_000)).toBe('1.2 MB')
    expect(photoSizeText(400)).toBe('1 KB')
  })
})

describe('the Expenses tab in the URL (spec M6-04 AC-1, AC-4, AC-5)', () => {
  const params = (search: string) => new URLSearchParams(search)

  it('opens the Expenses tab only from ?tab=expenses', () => {
    expect(tripRunTabOf(params('tab=expenses'))).toBe('expenses')
    expect(tripRunTabOf(params('tab=payments'))).toBe('overview')
    expect(tripRunTabOf(params(''))).toBe('overview')
  })

  it('reads one category, one method, the range and the page, and drops bad values', () => {
    expect(parseExpenseFilters(params('category=cat-fuel&method=cash&from=2026-12-06&to=2026-12-11&page=2'))).toEqual({
      category: 'cat-fuel',
      method: 'cash',
      from: '2026-12-06',
      to: '2026-12-11',
      page: 2,
    })
    expect(parseExpenseFilters(params('method=card&from=12-06&page=-1'))).toEqual(NO_EXPENSE_FILTERS)
  })

  it('writes the tab and the set filters, and nothing for the Overview', () => {
    const filters = { ...NO_EXPENSE_FILTERS, method: 'transaction' as const, from: '2026-12-10', page: 3 }
    expect(tripRunSearch('expenses', filters)).toBe('?tab=expenses&method=transaction&from=2026-12-10&page=3')
    expect(tripRunSearch('expenses', NO_EXPENSE_FILTERS)).toBe('?tab=expenses')
    expect(tripRunSearch('overview', filters)).toBe('')
  })

  it('asks the API for pages of 50 with its own names', () => {
    const filters = { category: 'cat-fuel', method: 'cash' as const, from: '2026-12-06', to: '', page: 2 }
    expect(expenseListQuery(filters)).toEqual({
      page: 2,
      pageSize: 50,
      categoryId: 'cat-fuel',
      paymentMethod: 'cash',
      from: '2026-12-06',
    })
    expect(expenseListQuery(NO_EXPENSE_FILTERS)).toEqual({ page: 1, pageSize: 50 })
  })

  it('says when a filter is set; the page alone is not a filter', () => {
    expect(isExpenseFiltered(NO_EXPENSE_FILTERS)).toBe(false)
    expect(isExpenseFiltered({ ...NO_EXPENSE_FILTERS, page: 2 })).toBe(false)
    expect(isExpenseFiltered({ ...NO_EXPENSE_FILTERS, to: '2026-12-11' })).toBe(true)
  })
})

describe('the expense rows (spec M6-04 AC-2, AC-6, AC-7)', () => {
  it('groups the rows by Pakistan day, keeping the API order', () => {
    const late = expense({ id: 'ex-late', spentAt: '2026-12-09T19:30:00.000Z' })
    const days = expenseDays([late, ...expenseRows])

    expect(days.map((day) => [day.date, day.expenses.map((item) => item.id)])).toEqual([
      ['2026-12-10', ['ex-late', 'ex-lunch', 'ex-fuel']],
      ['2026-12-09', ['ex-hotel']],
    ])
  })

  it('names an expense, its receipt and its archive lines', () => {
    const fuel = expenseRows[1]!

    expect(expenseName(fuel)).toBe('Fuel, PKR 5,400')
    expect(receiptDetails(fuel)).toBe('December 10th, 2026, 7:50 AM · Cash · Usman Tariq')
    expect(archiveSummary(fuel)).toBe('Fuel · PKR 5,400 · December 10th, 2026')
    expect(archivedLine(fuel)).toBe('Fuel · PKR 5,400. The trip totals are updated.')
  })
})

describe('editing an expense (spec M6-04b)', () => {
  const USMAN = expense().addedBy.id
  // The Hunza run ends December 11th, 2026: operations edits until the end of December 12th, Pakistan time.
  const fuel = expense({
    spentAt: '2026-12-10T02:50:23.000Z',
    note: 'Diesel, Skardu',
    receiptUrl: 'https://images.example.com/expense/2026/receipt.jpg',
    editableUntil: '2026-12-12T19:00:00.000Z',
  })
  const before = new Date('2026-12-12T18:59:00.000Z')
  const after = new Date('2026-12-12T19:00:00.000Z')

  it('fills the form from the saved expense, on the Pakistan clock (AC-5)', () => {
    expect(expenseFormValues(fuel)).toEqual({
      amount: '5400',
      categoryId: fuel.category.id,
      paymentMethod: 'cash',
      date: '2026-12-10',
      time: '07:50',
      note: 'Diesel, Skardu',
      receiptUrl: 'https://images.example.com/expense/2026/receipt.jpg',
    })
    expect(expenseFormValues(expense({ note: null, receiptUrl: null }))).toMatchObject({ note: '', receiptUrl: '' })
  })

  it('saves a cleared note and a removed photo as empty, and keeps the exact time when it did not change (AC-8)', () => {
    const values = { ...expenseSchema(after).parse(expenseFormValues(fuel)), note: '', receiptUrl: '' }

    expect(updateExpenseBody(values, fuel)).toEqual({
      amount: 5400,
      categoryId: fuel.category.id,
      paymentMethod: 'cash',
      spentAt: '2026-12-10T02:50:23.000Z',
      note: null,
      receiptUrl: null,
    })
    expect(updateExpenseBody({ ...values, time: '08:05' }, fuel).spentAt).toBe('2026-12-10T03:05:00.000Z')
  })

  it('reads the last minute operations may edit (AC-6)', () => {
    expect(editableUntilText(fuel)).toBe('December 12th, 2026, 11:59 PM')
  })

  it('lets the books keepers always edit, and operations its own rows until the window closes (AC-1, AC-6)', () => {
    expect(editWindowOf('super_admin', 'someone', fuel, after)).toBe('always')
    expect(editWindowOf('accounts', 'someone', fuel, after)).toBe('always')
    expect(editWindowOf('operations', USMAN, fuel, before)).toBe('open')
    expect(editWindowOf('operations', USMAN, fuel, after)).toBe('closed')
    expect(editWindowOf('operations', 'hina', fuel, before)).toBe('none')
    expect(editWindowOf('admin', USMAN, fuel, before)).toBe('none')
    expect(editWindowOf('sales', USMAN, fuel, before)).toBe('none')
  })
})
