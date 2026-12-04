'use client'

import { CircleAlert } from 'lucide-react'
import { useId } from 'react'

import { FieldError } from '@/app/_components/ui/field'
import { bestSeasonText, MONTH_NAMES, type SeasonMonth } from '@/lib/destinations'

type SeasonGridProps = {
  value: readonly SeasonMonth[]
  onChange: (months: SeasonMonth[]) => void
  error?: string
}

const ROWS: { state: SeasonMonth; label: string }[] = [
  { state: 'best', label: 'Best' },
  { state: 'possible', label: 'Possible' },
  { state: 'closed', label: 'Closed' },
]

/**
 * The best season as design F (spec M3-03 AC-6, M3-08 Q11): a radio per month in the Best, Possible and Closed rows,
 * and the line the website shows, built as the API builds it. Scrolls sideways on a phone.
 */
const SeasonGrid = ({ value, onChange, error }: SeasonGridProps) => {
  const name = useId()
  const errorId = `${name}-error`
  const describedBy = error ? errorId : undefined
  const choose = (month: number, state: SeasonMonth) =>
    onChange(value.map((old, index) => (index === month ? state : old)))

  return (
    <div className="grid min-w-0 content-start gap-2">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <p className="text-sm font-medium">
          Best season{' '}
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        </p>
        <p className="text-sm text-muted-foreground">
          Shown on the website as{' '}
          <strong className="font-semibold text-foreground">{bestSeasonText(value) ?? 'No best months yet'}</strong>
        </p>
      </div>
      <div
        data-invalid={Boolean(error)}
        className="overflow-x-auto rounded-xl border px-3 data-[invalid=true]:border-destructive"
      >
        <table className="w-full min-w-xl">
          <caption className="sr-only">Season by month</caption>
          <thead>
            <tr>
              <td />
              {MONTH_NAMES.map((month) => (
                <th
                  key={month}
                  scope="col"
                  className="px-1 py-2 text-center text-xs font-semibold text-muted-foreground"
                >
                  {month.slice(0, 3)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.state} className="border-t">
                <th scope="row" className="py-1 pr-3 text-left text-sm font-semibold whitespace-nowrap">
                  <span className="inline-flex items-center gap-2">
                    <span
                      data-season={row.state}
                      className="size-2.5 rounded-full data-[season=best]:bg-success data-[season=closed]:bg-muted-foreground data-[season=possible]:bg-warning"
                    />
                    {row.label}
                  </span>
                </th>
                {MONTH_NAMES.map((month, index) => (
                  <td key={month} className="p-0 text-center">
                    <label className="grid min-h-11 cursor-pointer place-items-center">
                      <input
                        type="radio"
                        name={`${name}-${index}`}
                        value={row.state}
                        aria-label={`${month}: ${row.state}`}
                        aria-describedby={describedBy}
                        checked={value[index] === row.state}
                        onChange={() => choose(index, row.state)}
                        className="size-4 accent-primary"
                      />
                    </label>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <FieldError id={errorId}>
        {error && (
          <>
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error}
          </>
        )}
      </FieldError>
    </div>
  )
}

export default SeasonGrid
