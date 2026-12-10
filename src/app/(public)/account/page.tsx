import { requireCustomer } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import AccountBand from './_components/AccountBand'
import AccountOverview from './_components/AccountOverview'

// Noindex comes from the account layout (spec M2-03 AC-9).
export const metadata: Metadata = { title: `My account | ${SITE_NAME}` }

/**
 * The customer's overview (spec M5-01, mockup m5-01): the account band greets them by first name, then the cards. Staff
 * go to their profile (AC-3); signed out goes to `/login`.
 */
const AccountPage = async () => {
  const user = await requireCustomer()
  const firstName = user.name.split(/\s+/)[0]
  return (
    <>
      <AccountBand title={`Welcome back, ${firstName}`} intro="Your trips, quotes and bookings in one place." />
      <div className="mx-auto w-full max-w-page px-gutter pt-8 pb-20">
        <AccountOverview />
      </div>
    </>
  )
}

export default AccountPage
