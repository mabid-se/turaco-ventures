import { canSee } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import VendorDetail from './_components/VendorDetail'

export const metadata: Metadata = { title: `Vendor | ${SITE_NAME}` }

type VendorPageProps = { params: Promise<{ id: string }> }

/**
 * One vendor (spec M3-02 AC-9 to AC-12, mockup `m3-02`): every staff role reads it; the super admin and operations
 * also edit and archive. The API decides every request.
 */
const VendorPage = async ({ params }: VendorPageProps) => {
  const user = await requireUser('vendors')
  const { id } = await params
  return <VendorDetail id={id} canEdit={canSee(user.role, 'vendor-editing')} />
}

export default VendorPage
