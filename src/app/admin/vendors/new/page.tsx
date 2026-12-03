import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import NewVendor from './_components/NewVendor'

export const metadata: Metadata = { title: `Add vendor | ${SITE_NAME}` }

/** "Add vendor" (spec M3-02 AC-8): the super admin and operations only; every other role goes to `/403` (AC-12). */
const NewVendorPage = async () => {
  await requireUser('vendor-editing')
  return <NewVendor />
}

export default NewVendorPage
