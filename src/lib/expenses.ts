import { tz, TZDate } from '@date-fns/tz'
import { format } from 'date-fns'
import { z } from 'zod'

import type { components } from '@/lib/api/generated/schema'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { formatPKR } from '@/lib/format/formatPKR'
import { PHOTO_MAX_BYTES, PHOTO_TYPES } from '@/lib/photos'

// Expenses (spec M6-03, mockup `m6-03`): the add form with the API's limits (API M6-02), its Pakistan date and time,
// the quick-add chips and the receipt photo's rules.

type Schemas = components['schemas']
export type Expense = Schemas['ExpenseDto']
export type ExpenseCategory = Schemas['ExpenseCategoryDto']
export type CreateExpense = Schemas['CreateExpenseDto']
export type ExpensePaymentMethod = Schemas['ExpensePaymentMethod']

const KARACHI = tz('Asia/Karachi')
export const NOTE_MAX = 500
const AMOUNT_MAX = 10_000_000
const WHOLE_RUPEES = /^\d{1,3}(,?\d{3})*$/

export const PAYMENT_METHOD_LABELS: Record<ExpensePaymentMethod, string> = { cash: 'Cash', transaction: 'Transaction' }

/** The Pakistan date (`YYYY-MM-DD`) and time (`HH:mm`) as the instant the API stores, in UTC. */
export function spentAtOf(date: string, time: string) {
  const [year, month, day] = date.split('-').map(Number)
  const [hours, minutes] = time.split(':').map(Number)
  const pakistan = new TZDate(year!, month! - 1, day!, hours!, minutes!, 'Asia/Karachi')
  return new Date(pakistan.getTime()).toISOString()
}

/** AC-3, AC-4, AC-6: checked at Save, against the clock at that moment. */
export const expenseSchema = (now: Date = new Date()) =>
  z
    .object({
      amount: z
        .string()
        .trim()
        .refine((amount) => {
          const rupees = Number(amount.replaceAll(',', ''))
          return WHOLE_RUPEES.test(amount) && rupees >= 1 && rupees <= AMOUNT_MAX
        }, 'Enter an amount from PKR 1 to PKR 10,000,000.')
        .transform((amount) => Number(amount.replaceAll(',', ''))),
      categoryId: z.string().min(1, 'Choose an active expense category'),
      paymentMethod: z.enum(['cash', 'transaction']),
      date: z.string().min(1, 'Choose the date'),
      time: z.string().min(1, 'Enter the time'),
      note: z.string().trim().max(NOTE_MAX, 'Use 500 characters or fewer'),
      receiptUrl: z.string(),
    })
    .superRefine((values, context) => {
      if (!values.date || !values.time) return
      if (new Date(spentAtOf(values.date, values.time)) > now) {
        context.addIssue({ code: 'custom', path: ['time'], message: 'The time cannot be in the future.' })
      }
    })

export type ExpenseFormInput = z.input<ReturnType<typeof expenseSchema>>
export type ExpenseFormValues = z.output<ReturnType<typeof expenseSchema>>

/** An empty form (AC-2): Cash, today and now on the Pakistan clock. */
export const expenseDefaults = (now: Date = new Date()): ExpenseFormInput => ({
  amount: '',
  categoryId: '',
  paymentMethod: 'cash',
  date: pakistanToday(now),
  time: format(now, 'HH:mm', { in: KARACHI }),
  note: '',
  receiptUrl: '',
})

/** `POST /admin/trip-runs/:id/expenses`: an empty note or photo is not sent. */
export function createExpenseBody(values: ExpenseFormValues): CreateExpense {
  return {
    amount: values.amount,
    categoryId: values.categoryId,
    paymentMethod: values.paymentMethod,
    spentAt: spentAtOf(values.date, values.time),
    ...(values.note && { note: values.note }),
    ...(values.receiptUrl && { receiptUrl: values.receiptUrl }),
  }
}

/** The quick-add chips (AC-5, DESIGN.md quick-add chip): a fixed web list, no API; the category each fills, by name. */
export const EXPENSE_QUICK_ADDS = [
  { label: 'Toll', category: 'Toll', note: 'Motorway toll' },
  { label: 'Fuel', category: 'Fuel', note: 'Diesel' },
  { label: 'Breakfast', category: 'Meals', note: 'Breakfast' },
] as const

export type QuickAdd = { label: string; categoryId: string; note: string }

/** AC-5 (Q3 A): each chip whose category is in the active list, by name in any case; the others are hidden. */
export function quickAddsFor(categories: ExpenseCategory[]): QuickAdd[] {
  return EXPENSE_QUICK_ADDS.flatMap(({ label, category, note }) => {
    const match = categories.find((item) => item.name.toLowerCase() === category.toLowerCase())
    return match ? [{ label, categoryId: match.id, note }] : []
  })
}

/** The saved toast's line (AC-10): "PKR 4,500 · Fuel · Cash", from the API's answer. */
export const expenseLine = (expense: Pick<Expense, 'amount' | 'category' | 'paymentMethod'>) =>
  `${formatPKR(expense.amount)} · ${expense.category.name} · ${PAYMENT_METHOD_LABELS[expense.paymentMethod]}`

/** AC-7: the receipt link's rules (API M6-02 AC-9), checked before asking for it. */
export function receiptFileProblem(file: File) {
  const isPhoto = (PHOTO_TYPES as readonly string[]).includes(file.type)
  return isPhoto && file.size <= PHOTO_MAX_BYTES ? null : 'Use a JPEG, PNG or WebP photo of up to 5 MB.'
}

/** "812 KB" or "1.2 MB" beside the photo's name (mockup `m6-03`). */
export function photoSizeText(bytes: number) {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1000))} KB`
}
