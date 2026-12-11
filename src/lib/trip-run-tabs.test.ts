import { describe, expect, it } from 'vitest'

import { NO_EXPENSE_FILTERS } from '@/lib/expenses'

import { tripRunSearch, tripRunTabOf, tripRunViewOf } from './trip-run-tabs'

describe('the trip run tabs in the URL (spec M6-04 AC-1, M6-05 AC-1, AC-3)', () => {
  const params = (search: string) => new URLSearchParams(search)

  it('opens Expenses from ?tab=expenses and Payments from ?tab=payments (spec M6-05 AC-1)', () => {
    expect(tripRunTabOf(params('tab=expenses'))).toBe('expenses')
    expect(tripRunTabOf(params('tab=payments'))).toBe('payments')
    expect(tripRunTabOf(params('tab=reports'))).toBe('overview')
    expect(tripRunTabOf(params(''))).toBe('overview')
  })

  it('gives the page to the open tab (spec M6-05 AC-3)', () => {
    expect(tripRunViewOf(params('tab=payments&page=2'))).toEqual({
      tab: 'payments',
      filters: NO_EXPENSE_FILTERS,
      paymentPage: 2,
    })
    expect(tripRunViewOf(params('tab=expenses&method=cash&page=3'))).toEqual({
      tab: 'expenses',
      filters: { ...NO_EXPENSE_FILTERS, method: 'cash', page: 3 },
      paymentPage: 1,
    })
  })

  it('writes the tab and the set filters, and nothing for the Overview', () => {
    const filters = { ...NO_EXPENSE_FILTERS, method: 'transaction' as const, from: '2026-12-10', page: 3 }
    const view = (tab: 'overview' | 'expenses' | 'payments', paymentPage = 1) => ({ tab, filters, paymentPage })
    expect(tripRunSearch(view('expenses'))).toBe('?tab=expenses&method=transaction&from=2026-12-10&page=3')
    expect(tripRunSearch({ ...view('expenses'), filters: NO_EXPENSE_FILTERS })).toBe('?tab=expenses')
    expect(tripRunSearch(view('overview'))).toBe('')
    expect(tripRunSearch(view('payments'))).toBe('?tab=payments')
    expect(tripRunSearch(view('payments', 2))).toBe('?tab=payments&page=2')
  })
})
