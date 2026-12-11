import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { reportRangeOf } from '@/lib/reports'
import { toSearchParams } from '@/lib/utils'
import type { Metadata } from 'next'

import TripRunsReport from './_components/TripRunsReport'

export const metadata: Metadata = { title: `Reports | ${SITE_NAME}` }

type ReportsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * The trip runs report (spec M6-06 AC-1, AC-2, mockup `m6-04`): the super admin, admin and accounts read it; sales,
 * operations and customers go to `/403`. The range starts from the URL, else this month. Kept out of search engines by
 * the admin layout.
 */
const ReportsPage = async ({ searchParams }: ReportsPageProps) => {
  await requireUser('reports')
  const today = pakistanToday()
  const initial = reportRangeOf(toSearchParams(await searchParams), today)
  return <TripRunsReport initial={initial} today={today} />
}

export default ReportsPage
