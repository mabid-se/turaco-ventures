import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import NewDestination from './_components/NewDestination'

export const metadata: Metadata = { title: `Add destination | ${SITE_NAME}` }

/** "Add destination" (spec M3-03 AC-4): the super admin and operations only; other roles go to `/403` (AC-12). */
const NewDestinationPage = async () => {
  await requireUser('content-editing')
  return <NewDestination />
}

export default NewDestinationPage
