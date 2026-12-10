import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import NewTripRun from './_components/NewTripRun'

export const metadata: Metadata = { title: `New trip run | ${SITE_NAME}` }

/**
 * "New trip run" (spec M6-01 AC-4, AC-11): the super admin and operations start runs; admin, sales and accounts go to
 * `/403`. The API checks every request too.
 */
const NewTripRunPage = async () => {
  await requireUser('trip-run-editing')
  return <NewTripRun />
}

export default NewTripRunPage
