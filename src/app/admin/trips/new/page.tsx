import type { Metadata } from 'next'

import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'

import NewTrip from './_components/NewTrip'

export const metadata: Metadata = { title: `Add trip | ${SITE_NAME}` }

/** "Add trip" (spec M3-06 AC-3): the super admin and operations only; other roles go to `/403` (AC-9). */
const NewTripPage = async () => {
  await requireUser('content-editing')
  return <NewTrip />
}

export default NewTripPage
