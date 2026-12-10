'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { useSignInOn, vendorFailureOf } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import { categoryNameSchema, type CategoryNameValues, type ExpenseCategory } from '@/lib/expenses'

/** Every category list starts with this key: the add form's active ones (spec M6-03) and all of them (spec M6-04). */
const CATEGORIES_KEY = ['admin', 'expense-categories'] as const

/** Every category, turned off too: the Category filter and "Manage categories" (spec M6-04 AC-4, AC-8). */
export function useAllExpenseCategories() {
  const categories = useQuery({
    queryKey: [...CATEGORIES_KEY, 'all'],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/expense-categories')),
    select: (answer) => answer.data,
  })
  useSignInOn([categories.error])
  return categories
}

/** After a category change: every category list, and every run's expense lists, which show the names. */
function refreshCategories(client: QueryClient) {
  void client.invalidateQueries({ queryKey: CATEGORIES_KEY })
  void client.invalidateQueries({
    predicate: ({ queryKey }) => queryKey[0] === 'admin' && queryKey[1] === 'trip-runs' && queryKey[3] === 'expenses',
  })
}

type CategoryChange = { id: string } & ({ name: string } | { isActive: boolean })

/** "Add", "Save name", "Turn off" and "Turn on" in "Manage categories" (spec M6-04 AC-8, AC-9). */
export function useCategoryChanges() {
  const client = useQueryClient()
  const add = useMutation({
    mutationFn: (name: string) =>
      apiRequest(() => sessionApiClient.POST('/api/v1/admin/expense-categories', { body: { name } })),
    onSuccess: () => refreshCategories(client),
  })
  const change = useMutation({
    mutationFn: ({ id, ...body }: CategoryChange) =>
      apiRequest(() =>
        sessionApiClient.PATCH('/api/v1/admin/expense-categories/{id}', { params: { path: { id } }, body }),
      ),
    onSuccess: () => refreshCategories(client),
  })
  useSignInOn([add.error, change.error])
  return { add, change }
}

/**
 * A category name form (the new category, or a rename): 2 to 40 characters; the API's 400 or 409 shows under the
 * field, any other failure in the dialog's alert.
 */
export function useCategoryNameForm(
  name: string,
  save: (name: string) => Promise<ExpenseCategory>,
  onSaved: () => void,
) {
  const form = useForm<CategoryNameValues>({ resolver: zodResolver(categoryNameSchema), defaultValues: { name } })
  const [failure, setFailure] = useState<string | null>(null)
  const submit = form.handleSubmit(async (values) => {
    setFailure(null)
    try {
      await save(values.name)
      form.reset({ name: '' })
      onSaved()
    } catch (error) {
      if (error instanceof ApiError && (error.status === 400 || error.status === 409)) {
        form.setError('name', { message: error.fieldErrors.name ?? error.message })
      } else setFailure(vendorFailureOf(error))
    }
  })
  return { form, submit, failure, isPending: form.formState.isSubmitting }
}
