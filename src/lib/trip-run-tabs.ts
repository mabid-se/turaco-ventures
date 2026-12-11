import { type ExpenseFilters, expenseFilterEntries, parseExpenseFilters } from '@/lib/expenses'

// The trip run page's tabs in the URL (spec M6-04 AC-1, M6-05 AC-1, AC-3): the open tab, the Expenses filters and the
// Payments page.

export type TripRunTab = 'overview' | 'expenses' | 'payments'

const TABS_IN_URL: readonly string[] = ['expenses', 'payments']

/** AC-1: `?tab=expenses` opens the Expenses tab, `?tab=payments` the Payments tab (spec M6-05 AC-1); else the Overview. */
export const tripRunTabOf = (params: URLSearchParams): TripRunTab => {
  const tab = params.get('tab') ?? ''
  return TABS_IN_URL.includes(tab) ? (tab as TripRunTab) : 'overview'
}

/** The run page's tab, the Expenses filters and the Payments page (spec M6-05 AC-3). */
export type TripRunView = { tab: TripRunTab; filters: ExpenseFilters; paymentPage: number }

/** The view from the URL: `page` belongs to the open tab. */
export function tripRunViewOf(params: URLSearchParams): TripRunView {
  const tab = tripRunTabOf(params)
  const filters = parseExpenseFilters(params)
  if (tab !== 'payments') return { tab, filters, paymentPage: 1 }
  return { tab, filters: { ...filters, page: 1 }, paymentPage: filters.page }
}

/** `?tab=expenses&category=…&method=cash&from=…&to=…&page=2`, `?tab=payments&page=2`; the Overview has no search. */
export function tripRunSearch({ tab, filters, paymentPage }: TripRunView): string {
  if (tab === 'overview') return ''
  const entries = tab === 'expenses' ? expenseFilterEntries(filters) : []
  const page = tab === 'expenses' ? filters.page : paymentPage
  const params = new URLSearchParams({ tab, ...Object.fromEntries(entries) })
  if (page > 1) params.set('page', String(page))
  return `?${params.toString()}`
}
