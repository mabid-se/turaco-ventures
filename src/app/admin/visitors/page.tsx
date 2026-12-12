import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { toSearchParams } from '@/lib/utils'
import { parseVisitFilters } from '@/lib/visits'
import type { Metadata } from 'next'

import VisitorsList from './_components/VisitorsList'

export const metadata: Metadata = { title: `Visitors | ${SITE_NAME}` }

type VisitorsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * The visitor log (spec M7-08 AC-1 to AC-5): the super admin and admins read it; other roles get `/403`. The filters
 * and page start from the URL. Kept out of search engines by the admin layout.
 */
const VisitorsPage = async ({ searchParams }: VisitorsPageProps) => {
  await requireUser('visitors')
  const initial = parseVisitFilters(toSearchParams(await searchParams))
  return <VisitorsList initial={initial} today={pakistanToday()} />
}

export default VisitorsPage
