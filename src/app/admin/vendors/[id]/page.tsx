import { canSee, type Role } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import VendorDetail from './_components/VendorDetail'

export const metadata: Metadata = { title: `Vendor | ${SITE_NAME}` }

type VendorPageProps = { params: Promise<{ id: string }> }

/** Bank accounts: edited by the super admin and accounts, read by operations, never shown to others (spec M3-02b). */
const bankAccessOf = (role: Role) => {
  if (canSee(role, 'vendor-bank-editing')) return 'edit'
  if (canSee(role, 'vendor-bank-accounts')) return 'read'
  return 'none'
}

/**
 * One vendor (spec M3-02 AC-9 to AC-12, M3-02b, mockup `m3-02`): every staff role reads it; the super admin and
 * operations also edit, link and archive. The API decides every request.
 */
const VendorPage = async ({ params }: VendorPageProps) => {
  const user = await requireUser('vendors')
  const { id } = await params
  return <VendorDetail id={id} canEdit={canSee(user.role, 'vendor-editing')} bank={bankAccessOf(user.role)} />
}

export default VendorPage
