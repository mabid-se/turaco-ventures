import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import { parseContentList } from '@/lib/content-list'
import { QUOTATION_CHIPS } from '@/lib/quotation-builder'
import { toSearchParams } from '@/lib/utils'
import type { Metadata } from 'next'

import QuotationsList from './_components/QuotationsList'

export const metadata: Metadata = { title: `Quotations | ${SITE_NAME}` }

type QuotationsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/**
 * The quotations list (spec M4-11, mockup `m4-04`): every staff role reads it; the API decides which quotations each
 * person sees (sales: their own leads'). Search, chips and page start from the URL; the list has no Archived tab.
 */
const QuotationsPage = async ({ searchParams }: QuotationsPageProps) => {
  const user = await requireUser('quotations')
  const initial = parseContentList(toSearchParams(await searchParams), QUOTATION_CHIPS)
  return <QuotationsList initial={{ ...initial, tab: 'active' }} role={user.role} />
}

export default QuotationsPage
