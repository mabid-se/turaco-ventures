import { canSee } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { parseContentList } from '@/lib/content-list'
import { DESTINATION_CHIPS } from '@/lib/destinations'
import { toSearchParams } from '@/lib/utils'
import type { Metadata } from 'next'

import DestinationsManager from './_components/DestinationsManager'

export const metadata: Metadata = { title: `Destinations | ${SITE_NAME}` }

type DestinationsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * The destinations list (spec M3-03, mockup `m3-07`): every staff role reads it; the super admin and operations also
 * add, edit and archive (AC-12). The tab, chips and page start from the URL (AC-2); the API checks every request.
 */
const DestinationsPage = async ({ searchParams }: DestinationsPageProps) => {
  const user = await requireUser('content')
  const initial = parseContentList(toSearchParams(await searchParams), DESTINATION_CHIPS)
  return <DestinationsManager initial={initial} canEdit={canSee(user.role, 'content-editing')} />
}

export default DestinationsPage
