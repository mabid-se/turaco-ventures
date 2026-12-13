'use client'

import { Globe, SearchX } from 'lucide-react'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import ListPages from '@/app/_components/shared/ListPages'
import { Button } from '@/app/_components/ui/button'
import { useAdminVisits } from '@/hooks/use-admin-visits'
import { ApiError } from '@/lib/api'
import { isVisitFiltered, NO_VISIT_FILTERS, type VisitFilters } from '@/lib/visits'

import VisitorFilters from './VisitorFilters'
import VisitRows from './VisitRows'

const NETWORK_LINE = 'We could not reach the server. Please try again in a minute.'

type ResultsProps = { visits: ReturnType<typeof useAdminVisits> }

/** The rows with the pages, or the loading, empty, no-match and error states (spec M7-08 AC-5, Error behavior). */
const Results = ({ visits }: ResultsProps) => {
  const { filters, update, list, retry } = visits
  if (list.error instanceof ApiError && list.error.status === 400) {
    return (
      <div className="p-4">
        <ErrorState title="Check the filters" message={list.error.message} />
      </div>
    )
  }
  if (list.isError) {
    return (
      <div className="p-4">
        <ErrorState title="We could not load the visits" message={NETWORK_LINE} onRetry={retry} />
      </div>
    )
  }
  const answer = list.data
  if (answer && answer.meta.total === 0) {
    return <NoVisits filters={filters} onClear={() => update({ ...NO_VISIT_FILTERS, bots: filters.bots })} />
  }
  return (
    <>
      <VisitRows rows={answer?.data ?? []} isLoading={!answer} isRefreshing={list.isPlaceholderData} />
      {answer && (
        <ListPages
          page={filters.page}
          pageCount={Math.max(1, Math.ceil(answer.meta.total / answer.meta.pageSize))}
          pageSize={answer.meta.pageSize}
          total={answer.meta.total}
          isPaging={list.isPlaceholderData}
          onPageChange={(page) => update({ ...filters, page })}
        />
      )}
    </>
  )
}

/** "No visits match" with Clear filters, or "No visits yet". */
const NoVisits = ({ filters, onClear }: { filters: VisitFilters; onClear: () => void }) => {
  if (isVisitFiltered(filters)) {
    return (
      <div className="p-4">
        <EmptyState
          icon={<SearchX />}
          title="No visits match"
          description="Try other filters, or clear them."
          action={
            <Button type="button" variant="outline" onClick={onClear}>
              Clear filters
            </Button>
          }
        />
      </div>
    )
  }
  return (
    <div className="p-4">
      <EmptyState icon={<Globe />} title="No visits yet" description="Visits show here once people open the website." />
    </div>
  )
}

type VisitorsListProps = { initial: VisitFilters; today: string }

/**
 * `/admin/visitors` (spec M7-08 AC-2 to AC-5, Q4 A on the M5-08 list frame): every visit, newest first, with the
 * filters in the URL and the DB-IP credit its licence asks for.
 */
const VisitorsList = ({ initial, today }: VisitorsListProps) => {
  const visits = useAdminVisits(initial)
  return (
    <>
      <div>
        <h1 className="text-h2">Visitors</h1>
        <p className="mt-2 text-muted-foreground">Newest first. Locations are approximate.</p>
      </div>
      <div className="mt-6 rounded-2xl border bg-card text-card-foreground shadow-sm">
        <VisitorFilters filters={visits.filters} today={today} onChange={visits.update} />
        <Results visits={visits} />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        <a href="https://db-ip.com" className="underline underline-offset-4 hover:text-foreground">
          IP Geolocation by DB-IP
        </a>
      </p>
    </>
  )
}

export default VisitorsList
