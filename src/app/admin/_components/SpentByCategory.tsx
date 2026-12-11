import { Receipt } from 'lucide-react'
import { useId } from 'react'

import MoneyText from '@/app/_components/shared/MoneyText'
import { Badge } from '@/app/_components/ui/badge'
import type { components } from '@/lib/api/generated/schema'
import { spendBarStep } from '@/lib/trip-runs'
import { cn, countLabel } from '@/lib/utils'

type CategorySpend = components['schemas']['CategorySpendDto']

/** The bar for each 5% step of `spendBarStep`; 0 is the mockup's thin sliver. Fixed text, so Tailwind finds them. */
const BAR_WIDTHS = [
  'w-1/100',
  'w-1/20',
  'w-1/10',
  'w-3/20',
  'w-1/5',
  'w-1/4',
  'w-3/10',
  'w-7/20',
  'w-2/5',
  'w-9/20',
  'w-1/2',
  'w-11/20',
  'w-3/5',
  'w-13/20',
  'w-7/10',
  'w-3/4',
  'w-4/5',
  'w-17/20',
  'w-9/10',
  'w-19/20',
  'w-full',
]

const NoExpenses = () => (
  <div className="flex flex-col items-center px-6 py-10 text-center">
    <span className="grid size-12 place-items-center rounded-full bg-secondary text-secondary-foreground">
      <Receipt aria-hidden="true" className="size-6" />
    </span>
    <p className="mt-4 font-semibold">No expenses recorded yet</p>
    <p className="mt-1 max-w-sm text-sm text-muted-foreground">Expenses added on the trip show here by category.</p>
  </div>
)

type SpentByCategoryProps = {
  rows: CategorySpend[]
  /** All the spending, for each bar's share. */
  spent: number
  /** The line beside the heading: "Highest first" (spec M6-02), "These 4 runs · highest first" (spec M6-06 AC-7). */
  note?: string
}

/**
 * Spec M6-02 AC-6, AC-7 and M6-06 AC-7: the API's rows in its order, highest first; each bar is its share of all
 * spending. The run's Overview and the report use it.
 */
const SpentByCategory = ({ rows, spent, note = 'Highest first' }: SpentByCategoryProps) => {
  const id = useId()
  return (
    <section aria-labelledby={id} className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={id} className="font-sans text-lg font-semibold">
          Spent by category
        </h2>
        <p className="text-sm text-muted-foreground">{note}</p>
      </div>
      {rows.length === 0 && <NoExpenses />}
      {rows.length > 0 && (
        <ul aria-label="Spent by category" className="mt-2 divide-y">
          {rows.map((row) => (
            <li key={row.category.id} className="grid gap-2 py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{row.category.name}</span>
                  {!row.category.isActive && <Badge variant="outline">Not in use</Badge>}
                  <span className="text-sm text-muted-foreground">{countLabel(row.count, 'expense')}</span>
                </span>
                <MoneyText amount={row.amount} className="font-semibold" />
              </div>
              <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-muted">
                <div className={cn('h-full rounded-full bg-chart-2', BAR_WIDTHS[spendBarStep(row.amount, spent)])} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default SpentByCategory
