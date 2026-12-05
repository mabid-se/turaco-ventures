import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import NewVehicle from './_components/NewVehicle'

export const metadata: Metadata = { title: `Add vehicle | ${SITE_NAME}` }

/** "Add vehicle" (spec M3-05 AC-3): the super admin and operations only; other roles go to `/403` (AC-9). */
const NewVehiclePage = async () => {
  await requireUser('content-editing')
  return <NewVehicle />
}

export default NewVehiclePage
