import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import AddExpense from './_components/AddExpense'

export const metadata: Metadata = { title: `Add expense | ${SITE_NAME}` }

type AddExpensePageProps = { params: Promise<{ id: string }> }

/**
 * "Add expense" (spec M6-03, mockup `m6-03`): every staff role that reads the run opens it; the super admin, accounts
 * and operations get the form, admin and sales a note (AC-11). Customers go to `/403`. The API checks every save.
 */
const AddExpensePage = async ({ params }: AddExpensePageProps) => {
  const user = await requireUser('trip-runs')
  const { id } = await params
  return <AddExpense id={id} role={user.role} />
}

export default AddExpensePage
