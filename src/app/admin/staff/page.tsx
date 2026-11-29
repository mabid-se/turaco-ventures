import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { parseStaffPage } from '@/lib/staff'
import { toSearchParams } from '@/lib/utils'
import type { Metadata } from 'next'

import StaffManager from './_components/StaffManager'

export const metadata: Metadata = { title: `Staff | ${SITE_NAME}` }

type StaffPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * Staff management (spec M2-06, mockup `m2-11`): the super admin only (AC-1); everyone else goes to `/403`. The
 * tab, filters and page start from the URL (AC-4); the API checks every request.
 */
const StaffPage = async ({ searchParams }: StaffPageProps) => {
  const user = await requireUser('staff')
  const initial = parseStaffPage(toSearchParams(await searchParams))
  return <StaffManager initial={initial} meId={user.id} />
}

export default StaffPage
