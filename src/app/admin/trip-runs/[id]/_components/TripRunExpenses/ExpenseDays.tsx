'use client'

import { Archive, Eye, EllipsisVertical, Pencil, Receipt } from 'lucide-react'
import Link from 'next/link'
import { useId } from 'react'

import MoneyText from '@/app/_components/shared/MoneyText'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu'
import { editExpenseLink, expensePageLink } from '@/lib/auth'
import { type Expense, expenseDays, expenseName, PAYMENT_METHOD_LABELS } from '@/lib/expenses'
import { formatCalendarDate, formatCalendarWeekday } from '@/lib/format/formatCalendarDate'
import { formatTime } from '@/lib/format/formatDate'

type RowActions = {
  onView: (expense: Expense) => void
  /** Edit for those who may change the row (spec M6-04b AC-1, Q3 A). */
  canEdit: (expense: Expense) => boolean
  /** Only for those who keep the books (spec M6-04 AC-7). */
  onArchive?: (expense: Expense) => void
}

/** The row menu (mockup `m6-02`, spec M6-04b AC-1): View for everyone, then Edit and Archive for who may. */
const RowMenu = ({ expense, canEdit, onArchive }: { expense: Expense } & Omit<RowActions, 'onView'>) => (
  <DropdownMenu modal={false}>
    <DropdownMenuTrigger asChild>
      <Button type="button" variant="ghost" size="icon" aria-label={`Actions for ${expenseName(expense)}`}>
        <EllipsisVertical aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-48">
      <DropdownMenuItem asChild className="min-h-11">
        <Link href={expensePageLink(expense)}>
          <Eye aria-hidden="true" />
          View
        </Link>
      </DropdownMenuItem>
      {canEdit(expense) && (
        <DropdownMenuItem asChild className="min-h-11">
          <Link href={editExpenseLink(expense)}>
            <Pencil aria-hidden="true" />
            Edit
          </Link>
        </DropdownMenuItem>
      )}
      {onArchive && (
        <DropdownMenuItem variant="destructive" onSelect={() => onArchive(expense)} className="min-h-11">
          <Archive aria-hidden="true" />
          Archive
        </DropdownMenuItem>
      )}
    </DropdownMenuContent>
  </DropdownMenu>
)

/** One expense (AC-3): time, category, method, note, who added it, the amount, the receipt and the menu. */
const ExpenseRow = ({ expense, onView, ...actions }: { expense: Expense } & RowActions) => (
  <li className="flex items-start gap-3 px-4 py-3">
    <span className="w-16 shrink-0 pt-0.5 text-sm text-muted-foreground tabular-nums">
      {formatTime(expense.spentAt)}
    </span>
    <div className="min-w-0 flex-1">
      <p className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">{expense.category.name}</span>
        <Badge variant="secondary">{PAYMENT_METHOD_LABELS[expense.paymentMethod]}</Badge>
      </p>
      {expense.note && <p className="mt-0.5 text-sm wrap-break-word">{expense.note}</p>}
      <p className="mt-0.5 text-sm text-muted-foreground">
        <span>{expense.addedBy.name}</span> · <span className="tabular-nums">{expense.number}</span>
      </p>
    </div>
    <div className="flex shrink-0 items-center gap-1">
      <MoneyText amount={expense.amount} className="pr-1 font-semibold" />
      {expense.receiptUrl && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`View the receipt: ${expenseName(expense)}`}
          onClick={() => onView(expense)}
        >
          <Receipt aria-hidden="true" />
        </Button>
      )}
      <RowMenu expense={expense} {...actions} />
    </div>
  </li>
)

type DayProps = { date: string; today: string; expenses: Expense[] } & RowActions

/** A Pakistan day: "Thursday, December 10th, 2026 · Today" and its rows. Its count and amount wait for API M6-02b. */
const ExpenseDay = ({ date, today, expenses, ...actions }: DayProps) => {
  const id = useId()
  const day = formatCalendarDate(date)
  return (
    <section aria-labelledby={id} className="border-b last:border-b-0">
      <div className="bg-muted/50 px-4 py-2">
        <h3 id={id} className="text-sm font-semibold">
          {formatCalendarWeekday(date)}, {day}
          {date === today && ' · '}
          {date === today && <span className="font-normal text-muted-foreground">Today</span>}
        </h3>
      </div>
      <ul aria-label={`Expenses on ${day}`} className="divide-y">
        {expenses.map((expense) => (
          <ExpenseRow key={expense.id} expense={expense} {...actions} />
        ))}
      </ul>
    </section>
  )
}

type ExpenseDaysProps = { expenses: Expense[]; today: string } & RowActions

/** The page's expenses by Pakistan day, newest first (spec M6-04 AC-2). */
const ExpenseDays = ({ expenses, today, ...actions }: ExpenseDaysProps) => (
  <div>
    {expenseDays(expenses).map((day) => (
      <ExpenseDay key={day.date} date={day.date} today={today} expenses={day.expenses} {...actions} />
    ))}
  </div>
)

export default ExpenseDays
