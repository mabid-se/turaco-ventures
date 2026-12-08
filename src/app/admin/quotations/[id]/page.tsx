import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import EditQuotation from './_components/EditQuotation'

export const metadata: Metadata = { title: `Quotation | ${SITE_NAME}` }

type QuotationPageProps = { params: Promise<{ id: string }> }

/**
 * A quotation (spec M4-03 AC-10, M4-11 AC-4, AC-10): every staff role opens it; operations and accounts only read. The
 * API decides whether this person may see it (a sales person only their leads').
 */
const QuotationPage = async ({ params }: QuotationPageProps) => {
  const user = await requireUser('quotations')
  const { id } = await params
  return <EditQuotation id={id} role={user.role} />
}

export default QuotationPage
