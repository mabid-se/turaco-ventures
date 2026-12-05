import { canSee } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import HotelDetail from './_components/HotelDetail'

export const metadata: Metadata = { title: `Hotel | ${SITE_NAME}` }

type HotelPageProps = { params: Promise<{ id: string }> }

/**
 * One hotel (spec M3-04 AC-4 to AC-11, mockup `m3-04`): every staff role reads it; the super admin and operations also
 * edit and archive, and only the super admin sees and sets cost prices (decision 30). The API decides every request.
 */
const HotelPage = async ({ params }: HotelPageProps) => {
  const user = await requireUser('content')
  const { id } = await params
  return <HotelDetail id={id} canEdit={canSee(user.role, 'content-editing')} showCost={user.role === 'super_admin'} />
}

export default HotelPage
