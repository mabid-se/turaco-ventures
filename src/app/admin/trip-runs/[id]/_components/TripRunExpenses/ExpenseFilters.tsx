'use client'

import { Check, ChevronDown, CirclePlus } from 'lucide-react'
import { useState } from 'react'

import DateRangeChip from '@/app/_components/shared/DateRangeChip'
import { ClearFilters } from '@/app/_components/shared/FilterChip'
import { Popover, PopoverContent, PopoverTrigger } from '@/app/_components/ui/popover'
import { useAllExpenseCategories } from '@/hooks/use-expense-categories'
import {
  type ExpenseFilters as Filters,
  isExpenseFiltered,
  NO_EXPENSE_FILTERS,
  PAYMENT_METHOD_LABELS,
} from '@/lib/expenses'
import type { TripRun } from '@/lib/trip-runs'

type Option = { value: string; label: string }

type ChoiceChipProps = {
  /** The filter's name ("Category"): the chip reads "Category: Fuel" once one is picked. */
  name: string
  listLabel: string
  /** The first option, which clears the filter ("Any category"). */
  anyLabel: string
  options: Option[]
  value: string
  onChange: (value: string) => void
}

/**
 * A one-pick filter chip (mockup `m6-02`, M6-08 Q7 A: the API takes one category and one method): dashed until set,
 * then filled; picking closes the list.
 */
const ChoiceChip = ({ name, listLabel, anyLabel, options, value, onChange }: ChoiceChipProps) => {
  const [isOpen, setOpen] = useState(false)
  const picked = options.find((option) => option.value === value)
  const pick = picked ? 'in' : 'off'
  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          data-pick={pick}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-input px-4 text-sm font-semibold text-muted-foreground transition hover:bg-accent hover:text-accent-foreground active:scale-95 aria-expanded:bg-accent data-[pick=in]:border-solid data-[pick=in]:border-transparent data-[pick=in]:bg-secondary data-[pick=in]:text-secondary-foreground motion-reduce:transition-none"
        >
          <CirclePlus aria-hidden="true" className="size-4 shrink-0 data-[pick=in]:hidden" data-pick={pick} />
          <span className="max-w-56 truncate">{picked ? `${name}: ${picked.label}` : name}</span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={name}
        className="w-64 origin-top p-1.5 duration-150 motion-reduce:animate-none"
      >
        <ul role="listbox" aria-label={listLabel} className="max-h-72 overflow-y-auto">
          {[{ value: '', label: anyLabel }, ...options].map((option) => (
            <li key={option.value} role="none">
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                }}
                className="group/opt flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent aria-selected:font-semibold motion-reduce:transition-none"
              >
                <Check aria-hidden="true" className="size-4 shrink-0 opacity-0 group-aria-selected/opt:opacity-100" />
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

const METHOD_OPTIONS = Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => ({ value, label }))

type ExpenseFiltersProps = { run: TripRun; today: string; filters: Filters; onChange: (filters: Filters) => void }

/** Category, Paid by and Date, with "Today" and "Whole trip" (spec M6-04 AC-4); any change goes back to page 1. */
const ExpenseFilters = ({ run, today, filters, onChange }: ExpenseFiltersProps) => {
  const categories = useAllExpenseCategories()
  const change = (patch: Partial<Filters>) => onChange({ ...filters, ...patch, page: 1 })
  const presets = [
    { label: 'Today', range: { from: today, to: today } },
    { label: 'Whole trip', range: { from: run.startDate, to: run.endDate } },
  ]
  return (
    <form
      role="search"
      aria-label="Filter expenses"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-wrap items-center gap-2 border-b p-4"
    >
      <ChoiceChip
        name="Category"
        listLabel="Categories"
        anyLabel="Any category"
        options={(categories.data ?? []).map((item) => ({ value: item.id, label: item.name }))}
        value={filters.category}
        onChange={(category) => change({ category })}
      />
      <ChoiceChip
        name="Paid by"
        listLabel="Payment methods"
        anyLabel="Any method"
        options={METHOD_OPTIONS}
        value={filters.method}
        onChange={(method) => change({ method: method as Filters['method'] })}
      />
      <DateRangeChip
        name="Date"
        summary="Spent"
        value={{ from: filters.from, to: filters.to }}
        month={today}
        presets={presets}
        onChange={(range) => change(range)}
      />
      {isExpenseFiltered(filters) && <ClearFilters onClear={() => onChange(NO_EXPENSE_FILTERS)} />}
    </form>
  )
}

export default ExpenseFilters
