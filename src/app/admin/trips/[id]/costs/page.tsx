import type { Metadata } from 'next'

import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { toSearchParams } from '@/lib/utils'

import TripCosts from './_components/TripCosts'

export const metadata: Metadata = { title: `Trip costs | ${SITE_NAME}` }

type TripCostsPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * What a trip costs a person (spec M9-01, mockup `m9-01`): the super admin only; every other role goes to `/403`
 * (AC-10). The API checks every request too. `?version=` opens one version.
 */
const TripCostsPage = async ({ params, searchParams }: TripCostsPageProps) => {
  await requireUser('trip-costs')
  const { id } = await params
  const search = toSearchParams(await searchParams)
  return <TripCosts tripId={id} initialVersion={search.get('version')} />
}

export default TripCostsPage
