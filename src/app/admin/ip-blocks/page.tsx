import { parseIpBlocksView } from '@/lib/ip-blocks'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import { toSearchParams } from '@/lib/utils'
import type { Metadata } from 'next'

import IpBlocksView from './_components/IpBlocksView'

export const metadata: Metadata = { title: `Blocked addresses | ${SITE_NAME}` }

type IpBlocksPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * Refused requests and IP blocks (spec M7-09 AC-1, AC-2): the super admin and admins read them and block or unblock;
 * other roles get `/403`. The tab, filters and page start from the URL. Kept out of search engines by the admin layout.
 */
const IpBlocksPage = async ({ searchParams }: IpBlocksPageProps) => {
  await requireUser('ip-blocks')
  const initial = parseIpBlocksView(toSearchParams(await searchParams))
  return <IpBlocksView initial={initial} today={pakistanToday()} />
}

export default IpBlocksPage
