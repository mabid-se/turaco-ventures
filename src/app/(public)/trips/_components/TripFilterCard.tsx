'use client'

import ComboboxField from '@/app/_components/shared/form/ComboboxField'
import { Button } from '@/app/_components/ui/button'
import { CUSTOM_TRIP_ITEM, TRIP_CATEGORY_ITEMS, TRIP_DATE_OPTIONS } from '@/lib/constants'
import type { ListCategory, TripDates, TripFilterState, TripSort } from '@/lib/trips'
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

export const TRIP_FILTER_PANEL_ID = 'trip-filter-panel'

/** The chip counts from the whole list (page mode only; the API sends none). */
export type TripCounts = Record<ListCategory | 'all', number>

type TripFilterCardProps = {
  filter: TripFilterState
  counts: TripCounts | null
  sortOptions: { value: TripSort; label: string }[]
  allChipId: string
  onCategoryChange: (category: ListCategory | null) => void
  onTypeChange: (type: TripDates | null) => void
  onSortChange: (sort: TripSort) => void
  onClear: () => void
}

const CHIP =
  'group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-input px-4 text-sm font-semibold transition-colors hover:bg-accent aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background'
const SEGMENT =
  'inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm sm:flex-none'

const Count = ({ value }: { value: number | undefined }) => {
  if (value === undefined) return null
  return <span className="text-muted-foreground tabular-nums group-aria-pressed:text-background/75">{value}</span>
}

/**
 * The raised "Find your trip" card (spec M1-04 AC-3, mockup m1-04): who is travelling, dates and sort. On phones the
 * choices sit in a panel behind "Filters", with a dot while any filter is set; from lg the panel is always open.
 */
const TripFilterCard = (props: TripFilterCardProps) => {
  const { filter, counts, sortOptions, allChipId, onCategoryChange, onTypeChange, onSortChange, onClear } = props
  const [isOpen, setIsOpen] = useState(false)
  const isActive = filter.category !== null || filter.type !== null || filter.sort !== 'departure'
  const panelState = isOpen ? 'open' : 'closed'

  return (
    <section aria-label="Find your trip" className="relative z-10 mx-auto -mt-14 w-full max-w-page px-gutter">
      <div className="rounded-xl border bg-card p-4 text-card-foreground shadow-lg sm:p-5">
        <div className="flex items-center justify-between gap-3 lg:hidden">
          <p className="text-sm font-semibold">Find your trip</p>
          <Button
            type="button"
            variant="outline"
            aria-expanded={isOpen}
            aria-controls={TRIP_FILTER_PANEL_ID}
            onClick={() => setIsOpen(!isOpen)}
            className="group"
          >
            <SlidersHorizontal aria-hidden="true" />
            Filters
            {isActive && (
              <>
                {' '}
                <span className="size-2 rounded-full bg-primary">
                  <span className="sr-only">(active)</span>
                </span>
              </>
            )}
            <ChevronDown className="transition-transform group-aria-expanded:rotate-180" aria-hidden="true" />
          </Button>
        </div>
        <div
          id={TRIP_FILTER_PANEL_ID}
          data-state={panelState}
          className="mt-4 hidden gap-5 border-t pt-4 data-[state=open]:grid lg:mt-0 lg:grid lg:border-t-0 lg:pt-0"
        >
          <fieldset>
            <legend className="mb-3 text-sm leading-tight font-semibold">Who is travelling</legend>
            <div className="flex flex-wrap gap-2">
              <button
                id={allChipId}
                type="button"
                aria-pressed={filter.category === null}
                onClick={() => onCategoryChange(null)}
                className={CHIP}
              >
                All <Count value={counts?.all} />
              </button>
              {TRIP_CATEGORY_ITEMS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={filter.category === item.value}
                  onClick={() => onCategoryChange(item.value as ListCategory)}
                  className={CHIP}
                >
                  {item.name} <Count value={counts?.[item.value as ListCategory]} />
                </button>
              ))}
              <Link href={CUSTOM_TRIP_ITEM.link} className={CHIP}>
                {CUSTOM_TRIP_ITEM.name}
              </Link>
            </div>
          </fieldset>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <fieldset className="w-full sm:w-auto">
              <legend className="mb-3 text-sm leading-tight font-semibold">Dates</legend>
              <div className="flex w-full gap-1 rounded-full bg-muted p-1 sm:inline-flex sm:w-auto">
                {TRIP_DATE_OPTIONS.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    aria-pressed={filter.type === option.value}
                    onClick={() => onTypeChange(option.value)}
                    className={SEGMENT}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="flex w-full flex-wrap items-end gap-3 sm:w-auto">
              <div className="w-full sm:w-56">
                <ComboboxField
                  id="trip-sort"
                  label="Sort by"
                  options={sortOptions}
                  value={filter.sort}
                  onChange={(value) =>
                    onSortChange(sortOptions.find((option) => option.value === value)?.value ?? 'departure')
                  }
                />
              </div>
              {isActive && (
                <Button type="button" variant="ghost" onClick={onClear}>
                  <X aria-hidden="true" />
                  Clear filters
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default TripFilterCard
