import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import ExpensePage from '../_components/ExpensePage'

export const metadata: Metadata = { title: `Edit expense | ${SITE_NAME}` }

type EditExpensePageProps = { params: Promise<{ id: string; expenseId: string }> }

/**
 * Edit one expense (spec M6-04b AC-5 to AC-10, Q1 A): the form for who may change it now, else the read view.
 * Customers go to `/403`; the API checks every save.
 */
const EditExpensePage = async ({ params }: EditExpensePageProps) => {
  const user = await requireUser('trip-runs')
  const { id, expenseId } = await params
  return <ExpensePage runId={id} expenseId={expenseId} role={user.role} userId={user.id} mode="edit" />
}

export default EditExpensePage
