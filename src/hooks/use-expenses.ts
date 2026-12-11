'use client'

import { keepPreviousData, type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import { tripRunKey } from '@/hooks/use-trip-runs'
import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import { type CreateExpense, type ExpenseFilters, expenseListQuery } from '@/lib/expenses'
import { type TripRunTab, type TripRunView, tripRunSearch, tripRunViewOf } from '@/lib/trip-run-tabs'

/** A run's expense lists (spec M6-04 Data and transaction behavior): one key per filters and page. */
const expensesKey = (runId: string) => [...tripRunKey(runId), 'expenses']

/** After an add, an edit or an archive: the run's Overview figures (spec M6-02) and its expense lists. */
export function refreshExpenses(client: QueryClient, runId: string) {
  void client.invalidateQueries({ queryKey: [...tripRunKey(runId), 'summary'] })
  void client.invalidateQueries({ queryKey: expensesKey(runId) })
}

/** The categories in use (spec M6-03 AC-4): only active ones take new expenses. */
export function useExpenseCategories() {
  const categories = useQuery({
    queryKey: ['admin', 'expense-categories', 'active'],
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/expense-categories', { params: { query: { active: true } } }),
      ),
    select: (answer) => answer.data,
  })
  useSignInOn([categories.error])
  return categories
}

/**
 * "Save expense" (spec M6-03 AC-10): once saved, the run's Overview figures (spec M6-02) and its expense lists
 * (web M6-04) are asked again.
 */
export function useCreateExpense(runId: string) {
  const client = useQueryClient()
  const create = useMutation({
    mutationFn: (body: CreateExpense) =>
      apiRequest(() =>
        sessionApiClient.POST('/api/v1/admin/trip-runs/{id}/expenses', { params: { path: { id: runId } }, body }),
      ),
    onSuccess: () => refreshExpenses(client, runId),
  })
  useSignInOn([create.error])
  return create
}

export type { TripRunView }

/**
 * The run page's tab, the Expenses filters (spec M6-04 AC-1, AC-4) and the Payments page (spec M6-05 AC-3) live in the
 * URL: a filter or a page adds a history entry, a tab replaces it, and Back restores the earlier state.
 */
export function useTripRunTabs(initial: TripRunView) {
  const [view, setView] = useState(initial)

  useEffect(() => {
    const restore = () => setView(tripRunViewOf(new URLSearchParams(window.location.search)))
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  const go = (next: TripRunView, how: 'push' | 'replace') => {
    setView(next)
    const url = `${window.location.pathname}${tripRunSearch(next)}`
    if (how === 'push') window.history.pushState(null, '', url)
    else window.history.replaceState(null, '', url)
  }
  return {
    ...view,
    openTab: (tab: TripRunTab) => go({ ...view, tab }, 'replace'),
    setFilters: (filters: ExpenseFilters) => go({ ...view, tab: 'expenses', filters }, 'push'),
    setPaymentPage: (paymentPage: number) => go({ ...view, tab: 'payments', paymentPage }, 'push'),
  }
}

/**
 * A run's expenses, one page of the filters (spec M6-04 AC-2 to AC-5). A 403 is operations not on the run (AC-10);
 * the last page stays on screen while the next loads.
 */
export function useTripRunExpenses(runId: string, filters: ExpenseFilters) {
  const query = expenseListQuery(filters)
  const list = useQuery({
    queryKey: [...expensesKey(runId), query],
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/trip-runs/{id}/expenses', { params: { path: { id: runId }, query } }),
      ),
    placeholderData: keepPreviousData,
  })
  useSignInOn([list.error])
  const retry = () => void list.refetch()
  if (list.error instanceof ApiError && list.error.status === 403) return { status: 'forbidden' as const, retry }
  if (list.isError) return { status: 'error' as const, retry }
  if (!list.data) return { status: 'loading' as const, retry }
  return { status: 'ready' as const, page: list.data, isPaging: list.isPlaceholderData, retry }
}

/** "Archive expense" (spec M6-04 AC-7): the lists and figures are asked again, also when it was already gone (404). */
export function useArchiveExpense(runId: string) {
  const client = useQueryClient()
  const archive = useMutation({
    mutationFn: (id: string) =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/expenses/{id}', { params: { path: { id } } })),
    onSuccess: () => refreshExpenses(client, runId),
    onError: (error) => {
      if (error instanceof ApiError && error.status === 404) refreshExpenses(client, runId)
    },
  })
  useSignInOn([archive.error])
  return archive
}
