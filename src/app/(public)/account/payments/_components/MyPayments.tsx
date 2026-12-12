'use client'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { MY_PAYMENTS_PAGE_SIZE, useMyPayments } from '@/hooks/use-my-payments'
import { MY_PAYMENTS_PAGE_LINK, MY_QUOTES_PAGE_LINK } from '@/lib/account'
import { WHATSAPP_LINK } from '@/lib/constants'
import { countLabel } from '@/lib/utils'
import { Receipt } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { ACCOUNT_ERROR_MESSAGE } from '../../_components/AccountOverview'
import PaymentRows from './PaymentRows'

/**
 * `/account/payments` below the band (spec M5-04 AC-1, AC-6 to AC-8): the count, the payments, the pages with the page
 * in the URL and the bank transfer line, or the empty, loading and error states.
 */
const MyPayments = ({ page }: { page: number }) => {
  const router = useRouter()
  const payments = useMyPayments(page)

  if (payments.isError) {
    return (
      <ErrorState
        title="We could not load your payments"
        message={ACCOUNT_ERROR_MESSAGE}
        onRetry={() => void payments.refetch()}
      />
    )
  }
  if (!payments.data) {
    return (
      <div role="status" aria-busy="true" aria-label="Loading your payments" className="grid gap-3">
        {[1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-12 rounded-xl" />
        ))}
      </div>
    )
  }

  const { data: rows, meta } = payments.data
  if (meta.total === 0) {
    return (
      <EmptyState
        icon={<Receipt />}
        title="No payments yet"
        description="When we record a payment for your trip, its receipt shows up here."
        action={
          <Button asChild variant="outline">
            <Link href={MY_QUOTES_PAGE_LINK}>See my quotes</Link>
          </Button>
        }
      />
    )
  }

  const pageCount = Math.ceil(meta.total / meta.pageSize)
  return (
    <div className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <p className="mb-4 text-sm text-muted-foreground">
        {countLabel(meta.total, 'payment')}
        {meta.total > 1 && ', newest first'}
      </p>
      <PaymentRows payments={rows} />
      {pageCount > 1 && (
        <ListPages
          page={page}
          pageCount={pageCount}
          pageSize={MY_PAYMENTS_PAGE_SIZE}
          total={meta.total}
          isPaging={payments.isPlaceholderData}
          onPageChange={(next) => router.push(`${MY_PAYMENTS_PAGE_LINK}?page=${next}`)}
        />
      )}
      <p className="mt-6 text-sm text-muted-foreground">
        Paid by bank transfer and it is not here yet? We record payments within a working day.{' '}
        <a href={WHATSAPP_LINK} className="font-semibold underline underline-offset-4">
          Ask on WhatsApp
        </a>
      </p>
    </div>
  )
}

export default MyPayments
