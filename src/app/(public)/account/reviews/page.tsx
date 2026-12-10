import { requireCustomer } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import AccountBand from '../_components/AccountBand'
import MyReviews from './_components/MyReviews'
import WriteReviewButton from './_components/WriteReviewButton'

// Noindex comes from the account layout (spec M2-03 AC-9).
export const metadata: Metadata = { title: `My reviews | ${SITE_NAME}` }

/** The customer's reviews (spec M5-07 AC-1, mockup `m5-07`). Staff go to their profile. */
const MyReviewsPage = async () => {
  const user = await requireCustomer()
  const reviewer = { name: user.name, city: user.city }
  return (
    <>
      <AccountBand
        title="My reviews"
        intro="Tell other travellers how it went. Reviews show on the website once we have read them."
        action={<WriteReviewButton user={reviewer} />}
      />
      <div className="mx-auto w-full max-w-page px-gutter pt-8 pb-20">
        <MyReviews user={reviewer} />
      </div>
    </>
  )
}

export default MyReviewsPage
