import { getQuoteOptions } from '@/lib/api/public'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import EditLead from './_components/EditLead'

export const metadata: Metadata = { title: `Edit lead | ${SITE_NAME}` }

type EditLeadPageProps = { params: Promise<{ id: string }> }

/**
 * A lead's Edit details (spec M4-02 AC-7, AC-8, mockup `m4-02?view=edit`): the super admin, admins and sales; the
 * API decides whether this person may change this lead (a sales person only their own).
 */
const EditLeadPage = async ({ params }: EditLeadPageProps) => {
  const user = await requireUser('leads')
  const [{ id }, options] = await Promise.all([params, getQuoteOptions()])
  return <EditLead id={id} options={options} me={{ id: user.id, name: user.name, role: user.role }} />
}

export default EditLeadPage
