import { canAssignLeads, isStaff } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { formatCalendarDate, formatCalendarWeekday, pakistanToday } from '@/lib/format/formatCalendarDate'
import { parseInsightsPeriod } from '@/lib/insights'
import { DASHBOARD_COPY } from '@/lib/leads'
import { greetingAt, toSearchParams } from '@/lib/utils'
import type { Metadata } from 'next'

import DashboardLeads from './_components/DashboardLeads'
import Insights from './_components/Insights/Insights'
import UpcomingTripRuns from './_components/UpcomingTripRuns'

export const metadata: Metadata = { title: `Dashboard | ${SITE_NAME}` }

type AdminPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * The staff dashboard (spec M2-04, mockup `m2-07` layout A): today's Pakistan date, the greeting (M2-03) and the role's
 * line, then the lead cards, or for roles without leads only the "Upcoming trip runs" card (AC-8, spec M6-01 AC-12).
 * Roles with leads also get the Insights section for the period in the address (spec M4-08 AC-1, AC-2).
 */
const AdminPage = async ({ searchParams }: AdminPageProps) => {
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
        {copy.leads && <DashboardLeads copy={copy.leads} today={today} />}
        {!copy.leads && <UpcomingTripRuns today={today} />}
      </div>
      {copy.leads && (
        <Insights
          initial={parseInsightsPeriod(toSearchParams(await searchParams))}
          today={today}
          isTeam={canAssignLeads(user.role)}
        />
      )}
    </>
  )
}

export default AdminPage
