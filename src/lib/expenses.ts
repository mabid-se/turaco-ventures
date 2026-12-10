import { tz, TZDate } from '@date-fns/tz'
import { format } from 'date-fns'
import { z } from 'zod'

import type { components } from '@/lib/api/generated/schema'
import { canSee, type Role } from '@/lib/auth'
import { isCalendarDate, pakistanToday } from '@/lib/format/formatCalendarDate'
import { formatDate, formatDateTime } from '@/lib/format/formatDate'
import { formatPKR } from '@/lib/format/formatPKR'
import { PHOTO_MAX_BYTES, PHOTO_TYPES } from '@/lib/photos'

// Expenses (spec M6-03, mockup `m6-03`): the add form with the API's limits (API M6-02), its Pakistan date and time,
// the quick-add chips and the receipt photo's rules.

type Schemas = components['schemas']
export type Expense = Schemas['ExpenseDto']
export type ExpenseCategory = Schemas['ExpenseCategoryDto']
export type CreateExpense = Schemas['CreateExpenseDto']
export type UpdateExpense = Schemas['UpdateExpenseDto']
export type ExpensePaymentMethod = Schemas['ExpensePaymentMethod']

const KARACHI = tz('Asia/Karachi')
export const NOTE_MAX = 500
const AMOUNT_MAX = 10_000_000
const WHOLE_RUPEES = /^\d{1,3}(,?\d{3})*$/

/** Why sales sees no expense (spec M6-03 AC-11, M6-04b Authorization; roles-and-routes.md section 4). */
export const EXPENSES_NOT_FOR_SALES =
  'Sales do not see expenses. They are for super admins, admins, accounts and operations.'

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

// Editing one expense (spec M6-04b, mockup `m6-03` edit and read views).

/** Pakistan `YYYY-MM-DD` and `HH:mm` of an instant. */
const pakistanDateTime = (iso: string) => ({
  date: format(new Date(iso), 'yyyy-MM-dd', { in: KARACHI }),
  time: format(new Date(iso), 'HH:mm', { in: KARACHI }),
})

/** AC-5: the edit form filled in from the saved expense. */
export const expenseFormValues = (expense: Expense): ExpenseFormInput => ({
  amount: String(expense.amount),
  categoryId: expense.category.id,
  paymentMethod: expense.paymentMethod,
  ...pakistanDateTime(expense.spentAt),
  note: expense.note ?? '',
  receiptUrl: expense.receiptUrl ?? '',
})

/** AC-8: `PATCH /admin/expenses/:id`; a cleared note or photo is `null`, an untouched date and time keep the instant. */
export function updateExpenseBody(values: ExpenseFormValues, saved: Expense): UpdateExpense {
  const was = pakistanDateTime(saved.spentAt)
  const sameTime = was.date === values.date && was.time === values.time
  return {
    amount: values.amount,
    categoryId: values.categoryId,
    paymentMethod: values.paymentMethod,
    spentAt: sameTime ? saved.spentAt : spentAtOf(values.date, values.time),
    note: values.note || null,
    receiptUrl: values.receiptUrl || null,
  }
}

/** AC-6: "December 12th, 2026, 11:59 PM", the last minute before `editableUntil`. */
export const editableUntilText = (expense: Expense) =>
  formatDateTime(new Date(Date.parse(expense.editableUntil) - 1).toISOString())

/**
 * Who may change an expense (AC-1, AC-6; API M6-02): the books keepers always; operations its own rows until the
 * window closes; nobody else. The API still decides each save.
 */
export function editWindowOf(role: Role, userId: string, expense: Expense, now: Date = new Date()) {
  if (canSee(role, 'expense-books')) return 'always'
  if (role !== 'operations' || expense.addedBy.id !== userId) return 'none'
  return now.getTime() < Date.parse(expense.editableUntil) ? 'open' : 'closed'
}

export type EditWindow = ReturnType<typeof editWindowOf>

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

// The Expenses tab (spec M6-04, mockup `m6-02`): the tab and filters in the URL, the list request, the day groups and
// the lines of the receipt viewer and Archive.

export type TripRunTab = 'overview' | 'expenses'

/** One category, one method (M6-08 Q7 A), the Pakistan days (both included, `''` for an open end) and the page. */
export type ExpenseFilters = {
  category: string
  method: ExpensePaymentMethod | ''
  from: string
  to: string
  page: number
}

export const NO_EXPENSE_FILTERS: ExpenseFilters = { category: '', method: '', from: '', to: '', page: 1 }
const EXPENSE_PAGE_SIZE = 50
const CATEGORY_ID = /^[\w-]{1,64}$/

/** AC-1: `?tab=expenses` opens the Expenses tab; anything else the Overview. */
export const tripRunTabOf = (params: URLSearchParams): TripRunTab =>
  params.get('tab') === 'expenses' ? 'expenses' : 'overview'

/** AC-4, AC-5: the filters from the URL; unknown values are dropped. */
export function parseExpenseFilters(params: URLSearchParams): ExpenseFilters {
  const read = (key: string, valid: (value: string) => boolean) => {
    const value = params.get(key) ?? ''
    return valid(value) ? value : ''
  }
  const method = read('method', (value) => value in PAYMENT_METHOD_LABELS) as ExpenseFilters['method']
  const page = Number(params.get('page'))
  return {
    category: read('category', (value) => CATEGORY_ID.test(value)),
    method,
    from: read('from', isCalendarDate),
    to: read('to', isCalendarDate),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

const filterEntries = ({ category, method, from, to }: ExpenseFilters) =>
  Object.entries({ category, method, from, to }).filter(([, value]) => value)

/** `?tab=expenses&category=…&method=cash&from=…&to=…&page=2`; the Overview has no search at all. */
export function tripRunSearch(tab: TripRunTab, filters: ExpenseFilters): string {
  if (tab === 'overview') return ''
  const params = new URLSearchParams({ tab, ...Object.fromEntries(filterEntries(filters)) })
  if (filters.page > 1) params.set('page', String(filters.page))
  return `?${params.toString()}`
}

/** `GET /admin/trip-runs/:id/expenses` with the API's names, in pages of 50 (the API's largest). */
export function expenseListQuery(filters: ExpenseFilters) {
  const { category, method, from, to, page } = filters
  return {
    page,
    pageSize: EXPENSE_PAGE_SIZE,
    ...(category && { categoryId: category }),
    ...(method && { paymentMethod: method }),
    ...(from && { from }),
    ...(to && { to }),
  }
}

/** A filter is set: "Clear filters" shows, and an empty list is "no match". */
export const isExpenseFiltered = (filters: ExpenseFilters) => filterEntries(filters).length > 0

/** AC-2: the rows by Pakistan day, in the API's order (latest first). */
export function expenseDays(expenses: Expense[]) {
  const days: { date: string; expenses: Expense[] }[] = []
  for (const expense of expenses) {
    const date = format(new Date(expense.spentAt), 'yyyy-MM-dd', { in: KARACHI })
    const last = days.at(-1)
    if (last?.date === date) last.expenses.push(expense)
    else days.push({ date, expenses: [expense] })
  }
  return days
}

/** "Fuel, PKR 5,400": the receipt viewer's title and the row buttons' names (AC-6, AC-7). */
export const expenseName = (expense: Expense) => `${expense.category.name}, ${formatPKR(expense.amount)}`

/** "December 10th, 2026, 7:50 AM · Cash · Usman Tariq" under the receipt viewer's title (AC-6). */
export const receiptDetails = (expense: Expense) =>
  `${formatDateTime(expense.spentAt)} · ${PAYMENT_METHOD_LABELS[expense.paymentMethod]} · ${expense.addedBy.name}`

/** "Fuel · PKR 5,400 · December 10th, 2026" in the Archive confirm (AC-7). */
export const archiveSummary = (expense: Expense) =>
  `${expense.category.name} · ${formatPKR(expense.amount)} · ${formatDate(expense.spentAt)}`

/** The "Expense archived" toast's line (AC-7). */
export const archivedLine = (expense: Expense) =>
  `${expense.category.name} · ${formatPKR(expense.amount)}. The trip totals are updated.`

/** A category's name (API M6-02 limits; spec M6-04 AC-8, AC-9). */
export const categoryNameSchema = z.object({
  name: z.string().trim().min(2, 'Use 2 to 40 characters.').max(40, 'Use 2 to 40 characters.'),
})
export type CategoryNameValues = z.infer<typeof categoryNameSchema>
