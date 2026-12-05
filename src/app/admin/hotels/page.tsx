import { canSee } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { parseContentList } from '@/lib/content-list'
import { HOTEL_CHIPS } from '@/lib/hotels'
import { toSearchParams } from '@/lib/utils'
import type { Metadata } from 'next'

import HotelsManager from './_components/HotelsManager'

export const metadata: Metadata = { title: `Hotels | ${SITE_NAME}` }

type HotelsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * The hotels list (spec M3-04, mockup `m3-07`): every staff role reads it; the super admin and operations also add,
 * edit and archive (AC-11). The tab, chips and page start from the URL (AC-2); the API checks every request.
 */
const HotelsPage = async ({ searchParams }: HotelsPageProps) => {
  const user = await requireUser('content')
  const initial = parseContentList(toSearchParams(await searchParams), HOTEL_CHIPS)
  return <HotelsManager initial={initial} canEdit={canSee(user.role, 'content-editing')} />
}

export default HotelsPage
