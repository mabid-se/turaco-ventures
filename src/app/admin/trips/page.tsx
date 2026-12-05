import type { Metadata } from 'next'

import { canSee } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { parseContentList } from '@/lib/content-list'
import { TRIP_CHIPS } from '@/lib/trips-admin'
import { toSearchParams } from '@/lib/utils'

import TripsManager from './_components/TripsManager'

export const metadata: Metadata = { title: `Trips | ${SITE_NAME}` }

type TripsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * The trips list (spec M3-06, mockup `m3-07`): every staff role reads it; the super admin and operations also add,
 * edit and archive (AC-9). The tab, chips and page start from the URL (AC-2); the API checks every request.
 */
const TripsPage = async ({ searchParams }: TripsPageProps) => {
  const user = await requireUser('content')
  const initial = parseContentList(toSearchParams(await searchParams), TRIP_CHIPS)
  return <TripsManager initial={initial} canEdit={canSee(user.role, 'content-editing')} />
}

export default TripsPage
