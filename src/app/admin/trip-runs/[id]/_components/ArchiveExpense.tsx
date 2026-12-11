'use client'

import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import { useArchiveExpense } from '@/hooks/use-expenses'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { archivedLine, archiveSummary, type Expense } from '@/lib/expenses'

type ArchiveProps = {
  runId: string
  expense: Expense | null
  onClose: () => void
  /** After the toast, for example back to the Expenses tab from the edit page (spec M6-04b AC-9). */
  onArchived?: () => void
}

/** "Archive this expense?" (spec M6-04 AC-7): once, then the toast; a failure stays in the dialog. */
const ArchiveExpense = ({ runId, expense, onClose, onArchived }: ArchiveProps) => {
  const archive = useArchiveExpense(runId)
  const close = () => {
    archive.reset()
    onClose()
  }
  const confirm = (picked: Expense) =>
    archive.mutate(picked.id, {
      onSuccess: () => {
        toast.success('Expense archived', { description: archivedLine(picked) })
        close()
        onArchived?.()
      },
    })
  return (
    <ConfirmDialog
      open={expense !== null}
      onOpenChange={(open) => !open && close()}
      title="Archive this expense?"
      description={expense ? archiveSummary(expense) : ''}
      confirmLabel="Archive expense"
      pendingLabel="Archiving…"
      cancelLabel="Keep expense"
      destructive
      isPending={archive.isPending}
      error={vendorFailureOf(archive.error) ?? undefined}
      onConfirm={() => expense && confirm(expense)}
    >
      It leaves the expenses list and the trip totals. This cannot be undone.
    </ConfirmDialog>
  )
}

export default ArchiveExpense
