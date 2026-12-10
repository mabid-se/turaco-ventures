import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { parseContentList } from '@/lib/content-list'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { TRIP_RUN_CHIPS } from '@/lib/trip-runs'
import { toSearchParams } from '@/lib/utils'
import type { Metadata } from 'next'

import TripRunsList from './_components/TripRunsList'

export const metadata: Metadata = { title: `Trip runs | ${SITE_NAME}` }

type TripRunsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * The trip runs list (spec M6-01 AC-2, AC-3, mockup `m6-01`): every staff role reads it; customers go to `/403`. The
 * search, Status chip, start-date range and page start from the URL. Kept out of search engines by the admin layout.
 */
const TripRunsPage = async ({ searchParams }: TripRunsPageProps) => {
  const user = await requireUser('trip-runs')
  const initial = parseContentList(toSearchParams(await searchParams), TRIP_RUN_CHIPS, { range: true })
  return <TripRunsList initial={initial} role={user.role} today={pakistanToday()} />
}

export default TripRunsPage
