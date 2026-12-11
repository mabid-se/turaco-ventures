'use client'

import { Lock, Pencil } from 'lucide-react'
import Link from 'next/link'
import { type ReactNode, useState } from 'react'

import MoneyText from '@/app/_components/shared/MoneyText'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Button } from '@/app/_components/ui/button'
import ReceiptViewer from '@/app/admin/trip-runs/[id]/_components/ReceiptViewer'
import { editExpenseLink, type Role, tripRunExpensesLink } from '@/lib/auth'
import {
  editableUntilText,
  type EditWindow,
  editWindowOf,
  type Expense,
  expenseName,
  PAYMENT_METHOD_LABELS,
  receiptDetails,
} from '@/lib/expenses'
import { formatDateTime } from '@/lib/format/formatDate'
import { cn } from '@/lib/utils'

type NoteProps = { runId: string; expense: Expense }

const NOTE = 'flex items-start gap-3 rounded-2xl border bg-card p-4 text-sm text-card-foreground'

/** Operations after its window (AC-3, AC-6). */
const Closed = ({ expense }: NoteProps) => (
  <div className={NOTE}>
    <Lock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    <div className="grid gap-1">
      <p className="font-semibold">Expenses can be edited until 24 hours after the trip ends</p>
      <p className="text-muted-foreground">
        {`This one could be edited until ${editableUntilText(expense)}. Ask accounts if it needs a change.`}
      </p>
    </div>
  </div>
)

/** The super admin and accounts (AC-3). */
const Always = ({ runId, expense }: NoteProps) => (
  <div className={cn(NOTE, 'flex-wrap items-center justify-between')}>
    <p>Super admins and accounts can always change an expense.</p>
    <Button asChild variant="outline">
      <Link href={editExpenseLink(runId, expense.id)}>
        <Pencil aria-hidden="true" />
        Edit
      </Link>
    </Button>
  </div>
)

const NOTES: Partial<Record<EditWindow, (props: NoteProps) => ReactNode>> = { always: Always, closed: Closed }

/** The receipt's thumbnail opens the M6-03 viewer (AC-4). */
const Receipt = ({ expense }: { expense: Expense }) => {
  const [isViewing, setViewing] = useState(false)
  if (!expense.receiptUrl) return <span className="text-muted-foreground">No receipt photo</span>
  return (
    <>
      <button
        type="button"
        aria-label="View the receipt photo"
        aria-haspopup="dialog"
        onClick={() => setViewing(true)}
        className="relative block size-20 cursor-pointer overflow-hidden rounded-lg bg-muted transition duration-150 active:scale-98 motion-reduce:transition-none"
      >
        <RemotePhoto src={expense.receiptUrl} alt="" sizes="5rem" />
      </button>
      <ReceiptViewer
        title={`Receipt: ${expenseName(expense)}`}
        details={receiptDetails(expense)}
        url={expense.receiptUrl}
        open={isViewing}
        onClose={() => setViewing(false)}
      />
    </>
  )
}

type ExpenseReadViewProps = NoteProps & { role: Role; userId: string }

/**
 * One expense, read only (spec M6-04b AC-2 to AC-4, mockup `m6-03` read view): the note for who may change it, the
 * amount and details, the receipt and the way back to the Expenses tab.
 */
const ExpenseReadView = ({ runId, expense, role, userId }: ExpenseReadViewProps) => {
  const Note = NOTES[editWindowOf(role, userId, expense)]
  const rows: [string, ReactNode][] = [
    ['Category', expense.category.name],
    ['Paid by', PAYMENT_METHOD_LABELS[expense.paymentMethod]],
    ['When', formatDateTime(expense.spentAt)],
    ['Added by', expense.addedBy.name],
    ...(expense.note ? [['Note', expense.note] as [string, ReactNode]] : []),
    ['Receipt', <Receipt key="receipt" expense={expense} />],
  ]
  return (
    <div className="mt-6 grid gap-5 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      {Note && <Note runId={runId} expense={expense} />}
      <div className="rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6">
        <MoneyText amount={expense.amount} className="text-h2 font-semibold" />
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {rows.map(([term, value]) => (
            <div key={term} className="grid gap-1">
              <dt className="text-sm text-muted-foreground">{term}</dt>
              <dd className="font-medium wrap-break-word">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Button asChild variant="outline" className="justify-self-start">
        <Link href={tripRunExpensesLink(runId)}>Back to the trip run</Link>
      </Button>
    </div>
  )
}

export default ExpenseReadView
