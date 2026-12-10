import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { parseExpenseFilters, tripRunTabOf } from '@/lib/expenses'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { toSearchParams } from '@/lib/utils'
import type { Metadata } from 'next'

import TripRunView from './_components/TripRunView'

export const metadata: Metadata = { title: `Trip run | ${SITE_NAME}` }

type TripRunPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * A trip run (spec M6-01 AC-7 to AC-11, mockup `m6-02` header): every staff role opens it; the super admin and
 * operations change it. Customers go to `/403`. The tab and the Expenses filters start from the URL (spec M6-04 AC-1).
 */
const TripRunPage = async ({ params, searchParams }: TripRunPageProps) => {
  const user = await requireUser('trip-runs')
  const { id } = await params
  const search = toSearchParams(await searchParams)
  const initial = { tab: tripRunTabOf(search), filters: parseExpenseFilters(search) }
  return <TripRunView id={id} role={user.role} userId={user.id} initial={initial} today={pakistanToday()} />
}

export default TripRunPage
