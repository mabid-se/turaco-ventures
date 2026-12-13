'use client'

import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { MY_QUOTES_PAGE_SIZE, useMyQuotes } from '@/hooks/use-my-quotes'
import { MY_QUOTES_PAGE_LINK } from '@/lib/account'
import { countLabel } from '@/lib/utils'
import { FileText } from 'lucide-react'
import { useRouter } from 'next/navigation'

import { ACCOUNT_ERROR_MESSAGE } from '../../_components/AccountOverview'
import QuoteRows from './QuoteRows'

// DESIGN.md Motion, content swap: the loaded rows fade in over the skeleton.
const FADE_IN = 'transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none'

const ListSkeleton = () => (
  <div role="status" aria-busy="true" aria-label="Loading your quotes" className="grid gap-3">
    <Skeleton className="h-5 w-48" />
    {[1, 2, 3, 4].map((row) => (
      <Skeleton key={row} className="h-16 rounded-xl" />
    ))}
  </div>
)

/**
 * `/account/quotes` below the band (spec M5-02 AC-1, AC-3, AC-9): the count, the quotations and the pages, with the page
 * in the URL (`?page=2`), or the empty, loading and error states.
 */
const MyQuotes = ({ page }: { page: number }) => {
  const router = useRouter()
  const quotes = useMyQuotes(page)

  if (quotes.isError) {
    return (
      <ErrorState
        title="We could not load your quotes"
        message={ACCOUNT_ERROR_MESSAGE}
        onRetry={() => void quotes.refetch()}
      />
    )
  }
  if (!quotes.data) return <ListSkeleton />

  const { data: rows, meta } = quotes.data
  if (meta.total === 0) {
    return (
      <EmptyState
        icon={<FileText />}
        title="No quotes yet"
        description="When we prepare a quotation for you, it shows up here."
        action={
          <Button asChild>
            <QuoteLink opening={{}}>Get a quote</QuoteLink>
          </Button>
        }
      />
    )
  }

  const pageCount = Math.ceil(meta.total / meta.pageSize)
  return (
    <div className={FADE_IN}>
      <p className="mb-4 text-sm text-muted-foreground">
        {countLabel(meta.total, 'quotation')}
        {meta.total > 1 && ', newest first'}
      </p>
      <QuoteRows quotes={rows} />
      {pageCount > 1 && (
        <ListPages
          page={page}
          pageCount={pageCount}
          pageSize={MY_QUOTES_PAGE_SIZE}
          total={meta.total}
          isPaging={quotes.isPlaceholderData}
          onPageChange={(next) => router.push(`${MY_QUOTES_PAGE_LINK}?page=${next}`)}
        />
      )}
    </div>
  )
}

export default MyQuotes
