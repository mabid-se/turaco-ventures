import { requireCustomer } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { pageFrom } from '@/lib/utils'
import type { Metadata } from 'next'

import AccountBand from '../_components/AccountBand'
import MyPayments from './_components/MyPayments'

// Noindex comes from the account layout (spec M2-03 AC-9).
export const metadata: Metadata = { title: `My payments | ${SITE_NAME}` }

type MyPaymentsPageProps = { searchParams: Promise<{ page?: string | string[] }> }

/** The customer's payments and receipts (spec M5-04, mockup `m5-05`). Staff go to their profile; signed out to `/login`. */
const MyPaymentsPage = async ({ searchParams }: MyPaymentsPageProps) => {
  await requireCustomer()
  const { page } = await searchParams
  return (
    <>
      <AccountBand title="My payments" intro="Payments we recorded for your trips. Download a receipt any time." />
      <div className="mx-auto w-full max-w-page px-gutter pt-8 pb-20">
        <MyPayments page={pageFrom(page)} />
      </div>
    </>
  )
}

export default MyPaymentsPage
