import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import { Input } from '@/app/_components/ui/input'
import { Label } from '@/app/_components/ui/label'
import { DESTINATION_SORT_OPTIONS, type Region } from '@/lib/constants'
import { parseDestinationSort, type DestinationSort } from '@/lib/utils'
import { Search } from 'lucide-react'

export type RegionChip = { value: Region | null; name: string; count: number }

type DestinationFilterCardProps = {
  searchId: string
  query: string
  region: Region | null
  sort: DestinationSort
  chips: RegionChip[]
  onQueryChange: (query: string) => void
  onRegionChange: (region: Region | null) => void
  onSortChange: (sort: DestinationSort) => void
}

/** The raised "Find a destination" card over the photo band (spec M1-03 AC-3, mockup m1-02). */
const DestinationFilterCard = (props: DestinationFilterCardProps) => {
  const { searchId, query, region, sort, chips, onQueryChange, onRegionChange, onSortChange } = props

  return (
    <section aria-label="Find a destination" className="relative z-10 mx-auto -mt-14 w-full max-w-page px-gutter">
      <form
        role="search"
        onSubmit={(event) => event.preventDefault()}
        className="grid gap-4 rounded-xl border bg-card p-4 text-card-foreground shadow-lg sm:p-5 lg:grid-cols-start-80 lg:items-end"
      >
        <div className="grid gap-2">
          <Label htmlFor={searchId}>Search destinations</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Hunza, lakes, Babusar…"
              autoComplete="off"
              className="pl-10"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-sm leading-tight font-semibold">Region</legend>
            <div className="flex flex-wrap gap-2">
              {chips.map((chip) => (
                <button
                  key={chip.name}
                  type="button"
                  aria-pressed={chip.value === region}
                  onClick={() => onRegionChange(chip.value)}
                  className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-input px-4 text-sm font-semibold transition-colors hover:bg-accent aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
                >
                  {chip.name}{' '}
                  <span className="text-muted-foreground tabular-nums group-aria-pressed:text-background/75">
                    {chip.count}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
          <div className="w-full sm:w-56">
            <ComboboxField
              id="destination-sort"
              label="Sort by"
              options={DESTINATION_SORT_OPTIONS}
              value={sort}
              onChange={(value) => onSortChange(parseDestinationSort(value))}
            />
          </div>
        </div>
      </form>
    </section>
  )
}

export default DestinationFilterCard
