import { canSee } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import { QuotationForbidden } from '../_components/BuilderStates'
import NewQuotation from './_components/NewQuotation'

export const metadata: Metadata = { title: `New quotation | ${SITE_NAME}` }

type NewQuotationPageProps = { searchParams: Promise<{ leadId?: string | string[] }> }

/**
 * A new quotation for a lead (spec M4-03 AC-2): the super admin, admins and sales; operations and accounts see the
 * 403 card (Authorization behavior). The API decides whether this person may quote this lead.
 */
const NewQuotationPage = async ({ searchParams }: NewQuotationPageProps) => {
  const user = await requireUser()
  if (!canSee(user.role, 'quotation-building')) return <QuotationForbidden />
  const { leadId } = await searchParams
  return <NewQuotation leadId={typeof leadId === 'string' ? leadId : ''} role={user.role} />
}

export default NewQuotationPage
