'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { tripRunKey } from '@/hooks/use-trip-runs'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import type { CreateExpense } from '@/lib/expenses'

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
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: [...tripRunKey(runId), 'summary'] })
      void client.invalidateQueries({ queryKey: [...tripRunKey(runId), 'expenses'] })
    },
  })
  useSignInOn([create.error])
  return create
}
