'use client'

import TripFilterCard, { type TripCounts } from '@/app/(public)/trips/_components/TripFilterCard'
import { ApiModeTrips, PageModeTrips } from '@/app/(public)/trips/_components/TripPages'
import { TripsSection } from '@/app/(public)/trips/_components/TripsSkeleton'
import { useTripFilter } from '@/hooks/use-trip-filter'
import type { TripListResult } from '@/lib/api/public'
import { TRIP_SORT_OPTIONS } from '@/lib/constants'
import { countTripCategories, parseTripFilter } from '@/lib/trips'
import { useSearchParams } from 'next/navigation'

export const ALL_CHIP_ID = 'trip-category-all'

export type TripFilterProps = {
  list: TripListResult
  /** The filter to open with, from the URL (`category`, `type`, `sort`); unknown values fall back to the defaults. */
  initial?: { category?: string | null; type?: string | null; sort?: string | null }
}

/**
 * The trips list's filter and results (spec M1-04 AC-2 to AC-4). Under 100 trips the page filters, sorts and counts;
 * from 100 the API filters and sorts, without counts or the price sort (Decision Q1).
 */
const TripFilter = ({ list, initial }: TripFilterProps) => {
  const isPageMode = list.mode === 'page'
  const { filter, setCategory, setType, setSort, clear } = useTripFilter(
    parseTripFilter(initial ?? {}, { priceSort: isPageMode }),
  )
  const counts: TripCounts | null =
    list.mode === 'page' ? { all: list.trips.length, ...countTripCategories(list.trips) } : null
  const sortOptions = TRIP_SORT_OPTIONS.filter((option) => isPageMode || option.value !== 'price')

  const clearFilters = () => {
    clear()
    document.getElementById(ALL_CHIP_ID)?.focus()
  }

  return (
    <>
      <TripFilterCard
        filter={filter}
        counts={counts}
        sortOptions={sortOptions}
        allChipId={ALL_CHIP_ID}
        onCategoryChange={setCategory}
        onTypeChange={setType}
        onSortChange={setSort}
        onClear={clearFilters}
      />
      <TripsSection>
        {list.mode === 'page' && (
          <PageModeTrips
            key={`${filter.category}-${filter.type}-${filter.sort}`}
            trips={list.trips}
            filter={filter}
            onClear={clearFilters}
          />
        )}
        {list.mode === 'api' && <ApiModeTrips firstPage={list.firstPage} filter={filter} onClear={clearFilters} />}
      </TripsSection>
    </>
  )
}

/** The filter with its first state read from the URL; the page wraps it in Suspense (useSearchParams). */
export const TripFilterFromUrl = (props: Omit<TripFilterProps, 'initial'>) => {
  const params = useSearchParams()
  return (
    <TripFilter
      {...props}
      initial={{ category: params.get('category'), type: params.get('type'), sort: params.get('sort') }}
    />
  )
}

export default TripFilter
