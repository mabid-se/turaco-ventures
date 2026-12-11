'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { refreshExpenses } from '@/hooks/use-expenses'
import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { UpdateExpense } from '@/lib/expenses'

/** One expense (spec M6-04b Data and transaction behavior). */
export const expenseKey = (id: string) => ['admin', 'expenses', id]

/**
 * One expense of a run (spec M6-04b AC-2, Error behavior): an expense of another run is not found, so a mistyped link
 * never shows it under this run's title. A 403 is operations not on the run.
 */
export function useExpense(runId: string, id: string) {
  const expense = useQuery({
    queryKey: expenseKey(id),
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/expenses/{id}', { params: { path: { id } } })),
  })
  useSignInOn([expense.error])
  const retry = () => void expense.refetch()
  const status = expense.error instanceof ApiError ? expense.error.status : 0
  if (status === 404 || (expense.data && expense.data.tripRun.id !== runId)) return { status: 'not-found' as const }
  if (status === 403) return { status: 'forbidden' as const }
  if (expense.isError) return { status: 'error' as const, retry }
  if (!expense.data) return { status: 'loading' as const }
  return { status: 'ready' as const, expense: expense.data }
}

/** "Save changes" (spec M6-04b AC-8): the expense, its run's figures and expense lists are asked again. */
export function useUpdateExpense(runId: string, id: string) {
  const client = useQueryClient()
  const update = useMutation({
    mutationFn: (body: UpdateExpense) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/expenses/{id}', { params: { path: { id } }, body })),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: expenseKey(id) })
      refreshExpenses(client, runId)
    },
  })
  useSignInOn([update.error])
  return update
}
