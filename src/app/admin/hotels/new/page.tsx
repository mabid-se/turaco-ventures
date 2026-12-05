import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import NewHotel from './_components/NewHotel'

export const metadata: Metadata = { title: `Add hotel | ${SITE_NAME}` }

/** "Add hotel" (spec M3-04 AC-3): the super admin and operations only; other roles go to `/403` (AC-11). */
const NewHotelPage = async () => {
  await requireUser('content-editing')
  return <NewHotel />
}

export default NewHotelPage
