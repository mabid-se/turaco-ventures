import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { parseContentList } from '@/lib/content-list'
import { ADMIN_REVIEW_CHIPS } from '@/lib/review'
import { toSearchParams } from '@/lib/utils'
import type { Metadata } from 'next'

import ReviewsList from './_components/ReviewsList'

export const metadata: Metadata = { title: `Reviews | ${SITE_NAME}` }

type ReviewsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * The customers' reviews (spec M5-08, mockup `m5-08`): super admin, admin, sales and operations read them; chips,
 * page and the open review (`?id=`) start from the URL. Accounts get `/403`.
 */
const ReviewsPage = async ({ searchParams }: ReviewsPageProps) => {
  const user = await requireUser('reviews')
  const params = toSearchParams(await searchParams)
  const initial = parseContentList(params, ADMIN_REVIEW_CHIPS)
  return <ReviewsList initial={{ ...initial, tab: 'active' }} role={user.role} openId={params.get('id')} />
}

export default ReviewsPage
