import { canSee } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { toSearchParams } from '@/lib/utils'
import { parseVendorList } from '@/lib/vendors'
import type { Metadata } from 'next'

import VendorsManager from './_components/VendorsManager'

export const metadata: Metadata = { title: `Vendors | ${SITE_NAME}` }

type VendorsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * The vendors list (spec M3-02, mockup `m3-01`): every staff role reads it; the super admin and operations also add,
 * edit and archive (AC-12). The tab, filters and page start from the URL (AC-5); the API checks every request.
 */
const VendorsPage = async ({ searchParams }: VendorsPageProps) => {
  const user = await requireUser('vendors')
  const initial = parseVendorList(toSearchParams(await searchParams))
  return <VendorsManager initial={initial} canEdit={canSee(user.role, 'vendor-editing')} />
}

export default VendorsPage
