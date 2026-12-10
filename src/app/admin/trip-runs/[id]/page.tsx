import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import TripRunView from './_components/TripRunView'

export const metadata: Metadata = { title: `Trip run | ${SITE_NAME}` }

type TripRunPageProps = { params: Promise<{ id: string }> }

/**
 * A trip run (spec M6-01 AC-7 to AC-11, mockup `m6-02` header): every staff role opens it; the super admin and
 * operations change it. Customers go to `/403`.
 */
const TripRunPage = async ({ params }: TripRunPageProps) => {
  const user = await requireUser('trip-runs')
  const { id } = await params
  return <TripRunView id={id} role={user.role} />
}

export default TripRunPage
