import { requireCustomer } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import AccountBand from '../_components/AccountBand'
import MyQuotes from './_components/MyQuotes'

// Noindex comes from the account layout (spec M2-03 AC-9).
export const metadata: Metadata = { title: `My quotes | ${SITE_NAME}` }

type MyQuotesPageProps = { searchParams: Promise<{ page?: string | string[] }> }

/** `?page=2` as a page number; anything else is the first page (spec M5-02 AC-3). */
const pageFrom = (value: string | string[] | undefined) => {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

/** The customer's quotations (spec M5-02, mockup `m5-02`). Staff go to their profile; signed out goes to `/login`. */
const MyQuotesPage = async ({ searchParams }: MyQuotesPageProps) => {
  await requireCustomer()
  const { page } = await searchParams
  return (
    <>
      <AccountBand title="My quotes" intro="Quotations we prepared for you. Open one for the details or the PDF." />
      <div className="mx-auto w-full max-w-page px-gutter pt-8 pb-20">
        <MyQuotes page={pageFrom(page)} />
      </div>
    </>
  )
}

export default MyQuotesPage
