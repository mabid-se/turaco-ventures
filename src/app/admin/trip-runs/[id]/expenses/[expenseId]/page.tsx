import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import ExpensePage from './_components/ExpensePage'

export const metadata: Metadata = { title: `Expense | ${SITE_NAME}` }

type ExpenseReadPageProps = { params: Promise<{ id: string; expenseId: string }> }

/** One expense, read only (spec M6-04b AC-2 to AC-4, Q1 A). Customers go to `/403`; the API checks every read. */
const ExpenseReadPage = async ({ params }: ExpenseReadPageProps) => {
  const user = await requireUser('trip-runs')
  const { id, expenseId } = await params
  return <ExpensePage runId={id} expenseId={expenseId} role={user.role} userId={user.id} mode="read" />
}

export default ExpenseReadPage
