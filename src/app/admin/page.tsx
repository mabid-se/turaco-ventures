import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { greetingAt } from '@/lib/utils'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: `Dashboard | ${SITE_NAME}` }

/** The placeholder dashboard until M2-04 (spec M2-03 AC-3, Q2 A): the greeting by Pakistan time and first name. */
const AdminPage = async () => {
  const user = await requireUser('dashboard')
  const firstName = user.name.trim().split(/\s+/)[0]
  return (
    <h1 className="text-h2">
      {greetingAt(new Date())}, {firstName}
    </h1>
  )
}

export default AdminPage
