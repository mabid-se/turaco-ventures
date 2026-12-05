import { canSee } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import VehicleDetail from './_components/VehicleDetail'

export const metadata: Metadata = { title: `Vehicle | ${SITE_NAME}` }

type VehiclePageProps = { params: Promise<{ id: string }> }

/**
 * One vehicle (spec M3-05 AC-4 to AC-9, mockup `m3-05`): every staff role reads it; the super admin and operations
 * also edit and archive, and only the super admin sees and sets cost prices (decision 30). The API decides every
 * request.
 */
const VehiclePage = async ({ params }: VehiclePageProps) => {
  const user = await requireUser('content')
  const { id } = await params
  return <VehicleDetail id={id} canEdit={canSee(user.role, 'content-editing')} showCost={user.role === 'super_admin'} />
}

export default VehiclePage
