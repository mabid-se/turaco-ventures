import { describe, expect, it } from 'vitest'

import type { components } from '@/lib/api/generated/schema'
import {
  createExpenseBody,
  expenseDefaults,
  expenseLine,
  type ExpenseFormInput,
  expenseSchema,
  photoSizeText,
  quickAddsFor,
  receiptFileProblem,
  spentAtOf,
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
