import { isStaff } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { formatCalendarDate, formatCalendarWeekday, pakistanToday } from '@/lib/format/formatCalendarDate'
import { DASHBOARD_COPY } from '@/lib/leads'
import { greetingAt } from '@/lib/utils'
import type { Metadata } from 'next'

import DashboardLeads from './_components/DashboardLeads'
import NoLeadAccess from './_components/NoLeadAccess'

export const metadata: Metadata = { title: `Dashboard | ${SITE_NAME}` }

/**
 * The staff dashboard (spec M2-04, mockup `m2-07` layout A): today's Pakistan date, the greeting (M2-03) and the role's
 * line, then the lead cards, or the no-access card for roles without leads, which then ask the API for nothing (AC-8).
 */
const AdminPage = async () => {
  const user = await requireUser('dashboard')
  // requireUser already sent a customer to /403; this only narrows the role.
  if (!isStaff(user.role)) return null
  const copy = DASHBOARD_COPY[user.role]
  const now = new Date()
  const today = pakistanToday(now)
  const firstName = user.name.trim().split(/\s+/)[0]
  return (
    <>
      <p className="text-sm font-semibold text-muted-foreground">
        {formatCalendarWeekday(today)}, {formatCalendarDate(today)}
      </p>
      <h1 className="mt-1 text-h2">
        {greetingAt(now)}, {firstName}
      </h1>
      <p className="mt-2 text-muted-foreground">{copy.line}</p>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {copy.leads && <DashboardLeads copy={copy.leads} />}
        {!copy.leads && <NoLeadAccess />}
      </div>
    </>
  )
}

export default AdminPage
