'use client'

import { RotateCcw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useId } from 'react'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import { useAddExpenseForm, useExpenseFormState } from '@/hooks/use-expense-form'
import { useReceiptUpload } from '@/hooks/use-receipt-upload'
import { tripRunPageLink } from '@/lib/auth'
import { expenseLine } from '@/lib/expenses'

import ExpenseFields from '@/app/admin/trip-runs/[id]/_components/ExpenseFields'
import ReceiptPhoto from '@/app/admin/trip-runs/[id]/_components/ReceiptPhoto'

/**
 * The add-expense form (spec M6-03 AC-2 to AC-10, mockup `m6-03`): the fields, the receipt photo and one large Save in
 * thumb reach. Save waits for a photo still uploading (Q1 A); saved, the form clears and a toast offers "Add another"
 * and "Back to the trip run". A failure keeps what was typed.
 */
const ExpenseForm = ({ run }: { run: { id: string; number: string } }) => {
  const router = useRouter()
  const waitId = useId()
  const form = useExpenseFormState()
  const receipt = useReceiptUpload((url) => form.setValue('receiptUrl', url))
  const add = useAddExpenseForm(run.id, form, (expense) => {
    receipt.remove()
    toast.success('Expense saved', {
      description: expenseLine(expense),
      action: { label: 'Back to the trip run', onClick: () => router.push(tripRunPageLink(run)) },
      cancel: { label: 'Add another', onClick: () => form.setFocus('amount') },
    })
  })
  const isUploading = receipt.status === 'uploading'
  const { setFocus } = form

  useEffect(() => setFocus('amount'), [setFocus])

  return (
    <form
      noValidate
      aria-label="Add expense"
      onSubmit={add.submit}
      className="mt-6 grid grid-cols-1 gap-5 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm transition-opacity duration-300 motion-reduce:transition-none sm:p-6 starting:opacity-0"
    >
      {add.failure && (
        <div className="grid gap-2">
          <FormAlert>{add.failure.text}</FormAlert>
          {add.failure.canRetry && (
            <Button type="button" variant="outline" className="justify-self-start" onClick={() => void add.submit()}>
              <RotateCcw aria-hidden="true" />
              Try again
            </Button>
          )}
        </div>
      )}
      <ExpenseFields form={form} />
      <ReceiptPhoto upload={receipt} error={form.formState.errors.receiptUrl?.message} />
      <div className="grid gap-2 border-t pt-4">
        <Button
          type="submit"
          size="lg"
          disabled={add.isPending || isUploading}
          aria-busy={add.isPending || undefined}
          aria-describedby={(isUploading && waitId) || undefined}
          className="h-14 w-full text-base"
        >
          {add.isPending ? 'Saving…' : 'Save expense'}
        </Button>
        {isUploading && (
          <p id={waitId} className="text-center text-sm text-muted-foreground">
            Wait for the photo or cancel it.
          </p>
        )}
      </div>
    </form>
  )
}

export default ExpenseForm
