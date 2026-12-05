import { canSee } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { parseContentList } from '@/lib/content-list'
import { toSearchParams } from '@/lib/utils'
import { VEHICLE_CHIPS } from '@/lib/vehicles'
import type { Metadata } from 'next'

import VehiclesManager from './_components/VehiclesManager'

export const metadata: Metadata = { title: `Transport | ${SITE_NAME}` }

type TransportPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * The transport list (spec M3-05, mockup `m3-07`): every staff role reads it; the super admin and operations also add,
 * edit and archive (AC-9). The tab, chips and page start from the URL (AC-2); the API checks every request.
 */
const TransportPage = async ({ searchParams }: TransportPageProps) => {
  const user = await requireUser('content')
  const initial = parseContentList(toSearchParams(await searchParams), VEHICLE_CHIPS)
  return <VehiclesManager initial={initial} canEdit={canSee(user.role, 'content-editing')} />
}

export default TransportPage
