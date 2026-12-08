import { canSee } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import { QuotationForbidden } from '../_components/BuilderStates'
import EditQuotation from './_components/EditQuotation'

export const metadata: Metadata = { title: `Quotation | ${SITE_NAME}` }

type QuotationPageProps = { params: Promise<{ id: string }> }

/**
 * A draft quotation (spec M4-03 AC-10): the super admin, admins and sales; operations and accounts see the 403 card
 * until the read view (M4-11). The API decides whether this person may see it (a sales person only their leads').
 */
const QuotationPage = async ({ params }: QuotationPageProps) => {
  const user = await requireUser()
  if (!canSee(user.role, 'quotation-building')) return <QuotationForbidden />
  const { id } = await params
  return <EditQuotation id={id} role={user.role} />
}

export default QuotationPage
