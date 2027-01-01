'use client'

import { Archive, Clock, RotateCcw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useId, useState } from 'react'
import { toast } from 'sonner'

import FormAlert from '@/app/_components/shared/FormAlert'
import { Button } from '@/app/_components/ui/button'
import ArchiveExpense from '@/app/admin/trip-runs/[id]/_components/ArchiveExpense'
import ExpenseFields from '@/app/admin/trip-runs/[id]/_components/ExpenseFields'
import ReceiptPhoto from '@/app/admin/trip-runs/[id]/_components/ReceiptPhoto'
import { useEditExpenseForm, useExpenseFormState } from '@/hooks/use-expense-form'
import { useReceiptUpload } from '@/hooks/use-receipt-upload'
import { canSee, type Role, tripRunExpensesLink } from '@/lib/auth'
import { editableUntilText, type Expense, expenseFormValues, expenseLine } from '@/lib/expenses'
import { formatDateTime } from '@/lib/format/formatDate'

/** Operations' window, while it is open (AC-6). */
const WindowNote = ({ expense }: { expense: Expense }) => (
  <p className="flex items-start gap-3 rounded-xl border bg-muted/50 p-3 text-sm">
    <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    {`You can edit this until ${editableUntilText(expense)}. After that it is read only; accounts can still change it.`}
  </p>
)

type EditExpenseFormProps = { expense: Expense; role: Role }

/**
 * The add form filled in to edit (spec M6-04b AC-5 to AC-10, mockup `m6-03` edit view): no quick add, the saved photo,
 * "Save changes" once, and Archive for the super admin and accounts. A failure keeps what was typed.
 */
const EditExpenseForm = ({ expense, role }: EditExpenseFormProps) => {
  const router = useRouter()
  const runId = expense.tripRun.id
  const waitId = useId()
  const [archiving, setArchiving] = useState<Expense | null>(null)
  const form = useExpenseFormState(expenseFormValues(expense))
  const receipt = useReceiptUpload((url) => form.setValue('receiptUrl', url), expense.receiptUrl ?? '')
  const back = () => router.push(tripRunExpensesLink(expense.tripRun))
  const edit = useEditExpenseForm(runId, expense, form, (saved) => {
    toast.success('Expense updated', {
      description: expenseLine(saved),
      action: { label: 'Back to the trip run', onClick: back },
    })
  })
  const isUploading = receipt.status === 'uploading'

  return (
    <form
      noValidate
      aria-label="Edit expense"
      onSubmit={edit.submit}
      className="mt-6 grid grid-cols-1 gap-5 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm transition-opacity duration-300 motion-reduce:transition-none sm:p-6 starting:opacity-0"
    >
      {role === 'operations' && <WindowNote expense={expense} />}
      {edit.failure && (
        <div className="grid gap-2">
          <FormAlert>{edit.failure.text}</FormAlert>
          {edit.failure.canRetry && (
            <Button type="button" variant="outline" className="justify-self-start" onClick={() => void edit.submit()}>
              <RotateCcw aria-hidden="true" />
              Try again
            </Button>
          )}
        </div>
      )}
      <ExpenseFields form={form} quickAdd={false} saved={expense.category} />
      <ReceiptPhoto
        upload={receipt}
        takeLabel="New photo"
        expenseId={expense.id}
        savedLine={`Added ${formatDateTime(expense.createdAt)}`}
        error={form.formState.errors.receiptUrl?.message}
      />
      <div className="grid gap-2 border-t pt-4">
        <Button
          type="submit"
          size="lg"
          disabled={edit.isPending || isUploading}
          aria-busy={edit.isPending || undefined}
          aria-describedby={(isUploading && waitId) || undefined}
          className="h-14 w-full text-base"
        >
          {edit.isPending ? 'Saving…' : 'Save changes'}
        </Button>
        {isUploading && (
          <p id={waitId} className="text-center text-sm text-muted-foreground">
            Wait for the photo or cancel it.
          </p>
        )}
        {canSee(role, 'expense-books') && (
          <Button type="button" variant="ghost" className="text-destructive" onClick={() => setArchiving(expense)}>
            <Archive aria-hidden="true" />
            Archive expense
          </Button>
        )}
      </div>
      <ArchiveExpense runId={runId} expense={archiving} onClose={() => setArchiving(null)} onArchived={back} />
    </form>
  )
}

export default EditExpenseForm
