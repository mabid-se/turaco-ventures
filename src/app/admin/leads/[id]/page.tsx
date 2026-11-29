import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import LeadDetail from './_components/LeadDetail'

export const metadata: Metadata = { title: `Lead | ${SITE_NAME}` }

type LeadPageProps = { params: Promise<{ id: string }> }

/**
 * One lead (spec M2-05 AC-10 to AC-16, mockup `m2-10`): the super admin, admins and sales only; the rest go to
 * `/403`. The API decides whether this person may see this lead (a sales person only their own).
 */
const LeadPage = async ({ params }: LeadPageProps) => {
  const user = await requireUser('leads')
  const { id } = await params
  return <LeadDetail id={id} me={{ id: user.id, name: user.name, role: user.role }} />
}

export default LeadPage
