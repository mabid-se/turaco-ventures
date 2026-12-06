import { getQuoteOptions } from '@/lib/api/public'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import NewLead from './_components/NewLead'

export const metadata: Metadata = { title: `Add lead | ${SITE_NAME}` }

/**
 * Add lead (spec M4-02, mockup `m4-02`): the super admin, admins and sales; the rest go to `/403`. The trip, hotel and
 * vehicle lists are the website's published ones (Q3 A).
 */
const NewLeadPage = async () => {
  const user = await requireUser('leads')
  const options = await getQuoteOptions()
  return <NewLead options={options} me={{ id: user.id, name: user.name, role: user.role }} />
}

export default NewLeadPage
