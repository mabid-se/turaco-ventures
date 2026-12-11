'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, type Resolver, type UseFormReturn } from 'react-hook-form'

import { useUpdateExpense } from '@/hooks/use-expense'
import { useCreateExpense } from '@/hooks/use-expenses'
import { ApiError } from '@/lib/api'
import {
  createExpenseBody,
  type Expense,
  expenseDefaults,
  expenseFormValues,
  type ExpenseFormInput,
  type ExpenseFormValues,
  expenseSchema,
  updateExpenseBody,
} from '@/lib/expenses'

export type ExpenseForm = UseFormReturn<ExpenseFormInput, unknown, ExpenseFormValues>

/** The API's field names on the form; `spentAt` shows under the time (spec M6-03 Error behavior). */
const FIELD_OF: Record<string, keyof ExpenseFormInput> = {
  amount: 'amount',
  categoryId: 'categoryId',
  paymentMethod: 'paymentMethod',
  spentAt: 'time',
  note: 'note',
  receiptUrl: 'receiptUrl',
}

const OFFLINE = 'We could not reach the server. Please try again in a minute. What you typed is kept.'

export type ExpenseFailure = { text: string; canRetry: boolean }

/** The form's alert (Error behavior): none when every problem shows under a field; the offline line with Try again. */
function failureOf(error: unknown): ExpenseFailure | null {
  if (!(error instanceof ApiError)) return null
  if (Object.keys(error.fieldErrors).some((field) => field in FIELD_OF)) return null
  if (error.kind === 'network' || error.status >= 500) return { text: OFFLINE, canRetry: true }
  return { text: error.message, canRetry: false }
}

/** Checked against the clock at each Save, so "now" is never stale (AC-6). */
const resolver: Resolver<ExpenseFormInput, unknown, ExpenseFormValues> = (values, context, options) =>
  zodResolver(expenseSchema(new Date()))(values, context, options)

/** The form's values: empty with Cash, today and now to add (AC-2); a saved expense's to edit (spec M6-04b AC-5). */
export const useExpenseFormState = (defaults: ExpenseFormInput = expenseDefaults()): ExpenseForm =>
  useForm({ resolver, defaultValues: defaults })

/** The API's field errors under their fields; the rest shows in the form's alert. */
function showFieldErrors(form: ExpenseForm, error: unknown) {
  if (!(error instanceof ApiError)) return
  for (const [apiField, message] of Object.entries(error.fieldErrors)) {
    const field = FIELD_OF[apiField]
    if (field) form.setError(field, { message })
  }
}

/**
 * "Add expense" (spec M6-03 AC-2 to AC-10): checked, then sent once. Saved, the form clears to its defaults for the
 * next one; failed, what was typed stays and the API's field errors show under their fields.
 */
export function useAddExpenseForm(runId: string, form: ExpenseForm, onSaved: (expense: Expense) => void) {
  const create = useCreateExpense(runId)

  const submit = form.handleSubmit((values) => {
    if (create.isPending) return
    create.mutate(createExpenseBody(values), {
      onSuccess: (expense) => {
        form.reset(expenseDefaults())
        onSaved(expense)
      },
      onError: (error) => showFieldErrors(form, error),
    })
  })

  return { submit, isPending: create.isPending, failure: failureOf(create.error) }
}

/**
 * "Save changes" (spec M6-04b AC-8, AC-10): checked, then sent once. Saved, the form keeps the API's values; failed,
 * what was typed stays and the API's field errors show under their fields.
 */
export function useEditExpenseForm(
  runId: string,
  saved: Expense,
  form: ExpenseForm,
  onSaved: (expense: Expense) => void,
) {
  const update = useUpdateExpense(runId, saved.id)

  const submit = form.handleSubmit((values) => {
    if (update.isPending) return
    update.mutate(updateExpenseBody(values, saved), {
      onSuccess: (expense) => {
        form.reset(expenseFormValues(expense))
        onSaved(expense)
      },
      onError: (error) => showFieldErrors(form, error),
    })
  })

  return { submit, isPending: update.isPending, failure: failureOf(update.error) }
}
