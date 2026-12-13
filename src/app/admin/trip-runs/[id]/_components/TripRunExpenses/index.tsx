'use client'

import { Plus, Receipt, SearchX } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { useTripRunExpenses } from '@/hooks/use-expenses'
import { addExpenseLink, canSee, type Role } from '@/lib/auth'
import {
  editWindowOf,
  type Expense,
  type ExpenseFilters as Filters,
  expenseName,
  isExpenseFiltered,
  receiptDetails,
} from '@/lib/expenses'
import { formatPKR } from '@/lib/format/formatPKR'
import type { TripRun } from '@/lib/trip-runs'
import { countLabel } from '@/lib/utils'

import ArchiveExpense from '../ArchiveExpense'
import ManageCategories from '../ManageCategories'
import NotAssigned from '../NotAssigned'
import ReceiptViewer from '../ReceiptViewer'
import ExpenseDays from './ExpenseDays'
import ExpenseFilters from './ExpenseFilters'

const Loading = () => (
  <section role="status" aria-label="Loading the expenses" aria-busy="true" className="grid gap-3 p-4">
    {[1, 2, 3, 4, 5].map((row) => (
      <Skeleton key={row} className="h-12 rounded-lg" />
    ))}
  </section>
)

type TripRunExpensesProps = {
  run: TripRun
  role: Role
  /** The signed-in person: operations edits only the rows it added (spec M6-04b AC-1). */
  userId: string
  /** The whole run's count and amount from its summary (spec M6-02), or null while it loads. */
  totals: { expenseCount: number; spent: number } | null
  filters: Filters
  onFiltersChange: (filters: Filters) => void
  today: string
}

/**
 * The Expenses tab (spec M6-04, mockup `m6-02`): the run's expenses by day with filters and pages, each receipt full
 * screen, and for the super admin and accounts Archive and "Manage categories".
 */
const TripRunExpenses = ({ run, role, userId, totals, filters, onFiltersChange, today }: TripRunExpensesProps) => {
  const expenses = useTripRunExpenses(run.id, filters)
  const [viewing, setViewing] = useState<Expense | null>(null)
  const [archiving, setArchiving] = useState<Expense | null>(null)
  const keepsBooks = canSee(role, 'expense-books')

  const results = () => {
    if (expenses.status === 'forbidden') return <NotAssigned />
    if (expenses.status === 'loading') return <Loading />
    if (expenses.status === 'error') {
      return (
        <ErrorState
          title="We could not load the expenses"
          message="We could not reach the server. Please try again in a minute."
          onRetry={expenses.retry}
        />
      )
    }
    const { data, meta } = expenses.page
    if (data.length === 0 && isExpenseFiltered(filters)) {
      return (
        <EmptyState
          icon={<SearchX />}
          title="No expenses match"
          description="Try another category, method or date, or clear the filters."
        />
      )
    }
    if (data.length === 0) {
      const add = canSee(role, 'expense-adding') && (
        <Button asChild>
          <Link href={addExpenseLink(run.id)}>
            <Plus aria-hidden="true" />
            Add expense
          </Link>
        </Button>
      )
      return (
        <EmptyState
          icon={<Receipt />}
          title="No expenses yet"
          description="Add each expense on the trip, with a photo of the receipt. They show here by day."
          action={add || undefined}
        />
      )
    }
    return (
      <>
        <ExpenseDays
          expenses={data}
          today={today}
          runId={run.id}
          onView={setViewing}
          canEdit={(expense) => editWindowOf(role, userId, expense) !== 'none'}
          {...(keepsBooks && { onArchive: setArchiving })}
        />
        <ListPages
          page={meta.page}
          pageCount={Math.ceil(meta.total / meta.pageSize)}
          pageSize={meta.pageSize}
          total={meta.total}
          isPaging={expenses.isPaging}
          onPageChange={(page) => onFiltersChange({ ...filters, page })}
        />
      </>
    )
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {totals && (
          <p className="text-muted-foreground">
            <strong className="font-semibold text-foreground">
              {countLabel(totals.expenseCount, 'expense')} · {formatPKR(totals.spent)}
            </strong>{' '}
            · newest first
          </p>
        )}
        {keepsBooks && <ManageCategories />}
      </div>
      <div className="mt-4 rounded-2xl border bg-card text-card-foreground shadow-sm">
        {expenses.status !== 'forbidden' && (
          <ExpenseFilters run={run} today={today} filters={filters} onChange={onFiltersChange} />
        )}
        {results()}
      </div>
      {viewing?.receiptUrl && (
        <ReceiptViewer
          title={`Receipt: ${expenseName(viewing)}`}
          details={receiptDetails(viewing)}
          url={viewing.receiptUrl}
          open
          onClose={() => setViewing(null)}
        />
      )}
      <ArchiveExpense runId={run.id} expense={archiving} onClose={() => setArchiving(null)} />
    </>
  )
}

export default TripRunExpenses
