import { canSee } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { parseContentList } from '@/lib/content-list'
import { galleryChips } from '@/lib/gallery'
import { toSearchParams } from '@/lib/utils'
import type { Metadata } from 'next'

import Gallery from './_components/Gallery'

export const metadata: Metadata = { title: `Gallery | ${SITE_NAME}` }

type GalleryPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * Every photo and video of the website (spec M9-04, mockup `m9-04`), for the super admin, admins and operations; the
 * search, filters, page and the open file (`?id=`) start from the address. Sales and accounts get `/403`.
 */
const GalleryPage = async ({ searchParams }: GalleryPageProps) => {
  const user = await requireUser('gallery')
  const params = toSearchParams(await searchParams)
  const initial = parseContentList(params, galleryChips(canSee(user.role, 'gallery-hiding')))
  return <Gallery initial={{ ...initial, tab: 'active' }} role={user.role} openId={params.get('id')} />
}

export default GalleryPage
