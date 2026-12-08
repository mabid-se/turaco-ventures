import { type ChartRow, monthLabel, rowSummary } from '@/lib/insights'
import Link from 'next/link'

import ChartCard, { BarTip, barParts, largestOf, TONES } from './ChartCard'

/**
 * "Month by month" (spec M4-08 AC-5; mockup `m4-06`): a column per month, confirmed at the bottom, the rest faded above,
 * against a scale of the largest month and its half. Labels shorten to one letter on phones. Columns grow from the
 * bottom; not with reduced motion.
 */
const MonthChart = ({ rows }: { rows: ChartRow[] }) => {
  const largest = largestOf(rows)
  return (
    <ChartCard id="month" title="Month by month" line="Leads by the month they came in." column="Month" rows={rows}>
      <div className="relative mt-6 pl-8">
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 -translate-y-1/2 text-xs text-muted-foreground tabular-nums"
        >
          {largest}
        </span>
        <span
          aria-hidden="true"
          className="absolute top-24 left-0 -translate-y-1/2 text-xs text-muted-foreground tabular-nums"
        >
          {Math.round(largest / 2)}
        </span>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 left-8 h-48">
          <span className="absolute inset-x-0 top-0 border-t border-border" />
          <span className="absolute inset-x-0 top-1/2 border-t border-border" />
          <span className="absolute inset-x-0 bottom-0 border-t border-foreground/40" />
        </div>
        <ol aria-label="Leads by month" className="relative flex items-start gap-1 sm:gap-3">
          {rows.map((row) => (
            <li key={row.key} className="flex min-w-0 flex-1 flex-col items-center gap-2">
              <Column row={row} largest={largest} />
              <MonthName month={row.key} />
            </li>
          ))}
        </ol>
      </div>
    </ChartCard>
  )
}

const Column = ({ row, largest }: { row: ChartRow; largest: number }) => {
  const { solid, faded, gap } = barParts(row, largest)
  const tone = TONES[row.tone]
  return (
    <Link
      href={row.href}
      aria-label={`${rowSummary(row)}. Open these leads.`}
      className="group/bar relative flex h-48 w-full max-w-12 rounded-t-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 1 100"
        preserveAspectRatio="none"
        className="size-full origin-bottom transition-transform duration-500 ease-out motion-reduce:transition-none starting:scale-y-0"
      >
        <rect y={100 - solid} width={1} height={solid} className={tone.solid} />
        <rect y={100 - solid - gap - faded} width={1} height={faded} className={tone.faded} />
      </svg>
      <BarTip row={row} className="left-0" />
    </Link>
  )
}

const MonthName = ({ month }: { month: string }) => {
  const label = monthLabel(month)
  return (
    <span aria-hidden="true" className="text-xs text-muted-foreground">
      <span className="sm:hidden">{label.letter}</span>
      <span className="hidden sm:inline">{label.short}</span>
    </span>
  )
}

export default MonthChart
