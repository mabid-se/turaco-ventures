import type { Metadata } from 'next'

import { canSee } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'

import TripDetail from './_components/TripDetail'

export const metadata: Metadata = { title: `Trip | ${SITE_NAME}` }

type TripPageProps = { params: Promise<{ id: string }> }

/**
 * One trip (spec M3-06 AC-4 to AC-9, mockup `m3-06`): every staff role reads it; the super admin and operations also
 * edit and archive. The API decides every request.
 */
const TripPage = async ({ params }: TripPageProps) => {
  const user = await requireUser('content')
  const { id } = await params
  return (
    <TripDetail id={id} canEdit={canSee(user.role, 'content-editing')} canSeeCosts={canSee(user.role, 'trip-costs')} />
  )
}

export default TripPage
