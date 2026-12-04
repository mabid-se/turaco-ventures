import { canSee } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import DestinationDetail from './_components/DestinationDetail'

export const metadata: Metadata = { title: `Destination | ${SITE_NAME}` }

type DestinationPageProps = { params: Promise<{ id: string }> }

/**
 * One destination (spec M3-03 AC-9 to AC-12, mockup `m3-03`): every staff role reads it; the super admin and
 * operations also edit and archive. The API decides every request.
 */
const DestinationPage = async ({ params }: DestinationPageProps) => {
  const user = await requireUser('content')
  const { id } = await params
  return <DestinationDetail id={id} canEdit={canSee(user.role, 'content-editing')} />
}

export default DestinationPage
