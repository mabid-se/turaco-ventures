'use client'

import DestinationCard, {
  type DestinationCardDestination,
} from '@/app/(public)/destinations/_components/DestinationCard'
import DestinationFilterCard, { type RegionChip } from '@/app/(public)/destinations/_components/DestinationFilterCard'
import { DESTINATION_GRID, DestinationsSection } from '@/app/(public)/destinations/_components/DestinationsSkeleton'
import EmptyState from '@/app/_components/shared/EmptyState'
import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import { Button } from '@/app/_components/ui/button'
import { useDestinationFilter } from '@/hooks/use-destination-filter'
import { CUSTOM_TRIP_ITEM, DESTINATION_SORT_OPTIONS, REGION_NAMES, type Region } from '@/lib/constants'
import { countLabel, matchesDestination, parseDestinationSort, sortDestinations, type TripSummary } from '@/lib/utils'
import { ArrowRight, SearchX } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

export const SEARCH_INPUT_ID = 'destination-search'

export type DestinationFilterProps = {
  destinations: DestinationCardDestination[]
  summaries: Record<string, TripSummary> | null
  /** The filter to open with, from the URL (`q`, `region`, `sort`); unknown values fall back to the defaults. */
  initial?: { q?: string | null; region?: string | null; sort?: string | null }
}

/** "All" plus each region that has a destination, with its count from the whole list (M0-16: counted on the web). */
function regionChips(destinations: DestinationCardDestination[]): RegionChip[] {
  const regions = (Object.keys(REGION_NAMES) as Region[]).map((value) => ({
    value,
    name: REGION_NAMES[value],
    count: destinations.filter((destination) => destination.region === value).length,
  }))
  return [{ value: null, name: 'All', count: destinations.length }, ...regions.filter((chip) => chip.count > 0)]
}

const NoMatch = ({ onClear }: { onClear: () => void }) => (
  <EmptyState
    icon={<SearchX className="size-6" />}
    title="No destinations match your search"
    description="Try another name or region. If the place you have in mind is not listed, we can still plan a custom trip there."
    action={
      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" variant="outline" onClick={onClear}>
          Clear filters
        </Button>
        <Button asChild variant="link">
          <Link href={CUSTOM_TRIP_ITEM.link}>
            Plan a custom trip <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    }
  />
)

/**
 * Search, region chips, sort and the matching cards, all on the page (spec M1-03 AC-3, Decisions 2 and 3). "Sort by"
 * sits above the cards, outside the filter card (spec M1-11 AC-3).
 */
const DestinationFilter = ({ destinations, summaries, initial }: DestinationFilterProps) => {
  const { filter, setQuery, setRegion, setSort, clear } = useDestinationFilter({
    query: initial?.q ?? '',
    region: initial?.region ?? null,
    sort: parseDestinationSort(initial?.sort ?? null),
  })
  const chips = regionChips(destinations)
  const region = chips.find((chip) => chip.value === filter.region)?.value ?? null
  const matching = destinations.filter(
    (destination) => (!region || destination.region === region) && matchesDestination(destination, filter.query),
  )
  const visible = sortDestinations(matching, summaries, filter.sort)

  const clearFilters = () => {
    clear()
    document.getElementById(SEARCH_INPUT_ID)?.focus()
  }

  return (
    <>
      <DestinationFilterCard
        searchId={SEARCH_INPUT_ID}
        query={filter.query}
        region={region}
        chips={chips}
        onQueryChange={setQuery}
        onRegionChange={setRegion}
      />
      <DestinationsSection>
        <div className="mb-6 flex justify-end">
          <div className="w-full sm:w-56">
            <ComboboxField
              id="destination-sort"
              label="Sort by"
              options={DESTINATION_SORT_OPTIONS}
              value={filter.sort}
              onChange={(value) => setSort(parseDestinationSort(value))}
            />
          </div>
        </div>
        <p role="status" className="sr-only">
          {countLabel(visible.length, 'destination')}
        </p>
        {visible.length === 0 && <NoMatch onClear={clearFilters} />}
        {visible.length > 0 && (
          <ul className={DESTINATION_GRID}>
            {visible.map((destination) => (
              <li key={destination.id}>
                <DestinationCard destination={destination} summary={summaries?.[destination.slug]} />
              </li>
            ))}
          </ul>
        )}
      </DestinationsSection>
    </>
  )
}

/** The filter with its first state read from the URL; the page wraps it in Suspense (useSearchParams). */
export const DestinationFilterFromUrl = (props: Omit<DestinationFilterProps, 'initial'>) => {
  const params = useSearchParams()
  return (
    <DestinationFilter
      {...props}
      initial={{ q: params.get('q'), region: params.get('region'), sort: params.get('sort') }}
    />
  )
}

export default DestinationFilter
