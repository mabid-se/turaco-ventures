'use client'

import { ArrowLeft, Info, SearchX } from 'lucide-react'
import Link from 'next/link'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import NotAssigned from '@/app/admin/trip-runs/[id]/_components/NotAssigned'
import { useExpense } from '@/hooks/use-expense'
import { type Role, tripRunExpensesLink } from '@/lib/auth'
import { editWindowOf, type Expense, EXPENSES_NOT_FOR_SALES } from '@/lib/expenses'
import { formatDateTime } from '@/lib/format/formatDate'

import EditExpenseForm from './EditExpenseForm'
import ExpenseReadView from './ExpenseReadView'

type ExpensePageProps = { runId: string; expenseId: string; role: Role; userId: string; mode: 'read' | 'edit' }

const Loading = () => (
  <section aria-label="Loading the expense" aria-busy="true" className="mx-auto grid w-full max-w-xl gap-4">
    <Skeleton className="h-5 w-56" />
    <Skeleton className="h-9 w-48" />
    <Skeleton className="h-4 w-64 max-w-full" />
    <Skeleton className="h-80 rounded-2xl" />
  </section>
)

/** The run as this address names it: the page has no expense to take it from. */
const NotFound = ({ runId }: { runId: string }) => (
  <EmptyState
    icon={<SearchX />}
    title="Expense not found"
    description="It may have been archived, or the link is wrong."
    action={
      <Button asChild variant="outline">
        <Link href={tripRunExpensesLink({ number: runId })}>Back to the trip run</Link>
      </Button>
    }
  />
)

const SalesNote = () => (
  <p className="mx-auto flex w-full max-w-xl items-start gap-3 rounded-2xl border bg-card p-4 text-sm text-card-foreground">
    <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    {EXPENSES_NOT_FOR_SALES}
  </p>
)

const Title = ({ editing }: { editing: boolean }) => {
  if (editing) return <h1 className="mt-2 text-h2">Edit expense</h1>
  return (
    <h1 className="mt-2 flex flex-wrap items-center gap-3 text-h2">
      Expense <Badge variant="secondary">Read only</Badge>
    </h1>
  )
}

/** The run's back link, the title and who added the expense when (AC-2, AC-5). */
const Header = ({ expense, editing }: { expense: Expense; editing: boolean }) => (
  <>
    <Link
      href={tripRunExpensesLink(expense.tripRun)}
      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
      {expense.tripRun.title}
    </Link>
    <Title editing={editing} />
    <p className="mt-1 text-sm text-muted-foreground">
      <span className="tabular-nums">{expense.number}</span> ·{' '}
      <span>{`Added by ${expense.addedBy.name} on ${formatDateTime(expense.createdAt)}`}</span>
    </p>
  </>
)

const LoadedExpense = ({ runId, expenseId, role, userId, mode }: ExpensePageProps) => {
  const found = useExpense(runId, expenseId)
  if (found.status === 'loading') return <Loading />
  if (found.status === 'not-found') return <NotFound runId={runId} />
  if (found.status === 'forbidden') return <NotAssigned />
  if (found.status === 'error') {
    return (
      <ErrorState
        title="We could not load the expense"
        message="We could not reach the server. Please try again in a minute."
        onRetry={found.retry}
      />
    )
  }
  const { expense } = found
  const window = editWindowOf(role, userId, expense)
  const editing = mode === 'edit' && (window === 'always' || window === 'open')
  return (
    <div className="mx-auto w-full max-w-xl">
      <Header expense={expense} editing={editing} />
      {editing && <EditExpenseForm expense={expense} role={role} />}
      {!editing && <ExpenseReadView expense={expense} role={role} userId={userId} />}
    </div>
  )
}

/**
 * One expense (spec M6-04b, mockup `m6-03` edit and read views): the edit page gives the form to who may change it
 * now and the read view to everyone else; sales reads why it sees none. The API decides every save.
 */
const ExpensePage = (props: ExpensePageProps) => {
  if (props.role === 'sales') return <SalesNote />
  return <LoadedExpense {...props} />
}

export default ExpensePage
