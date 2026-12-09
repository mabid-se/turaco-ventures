import { type ChartRow, rowSummary } from '@/lib/insights'
import Link from 'next/link'

import ChartCard, { BarTip, barParts, largestOf, TONES } from './ChartCard'

type BarListProps = { id: string; title: string; line: string; column: string; label: string; rows: ChartRow[] }

/**
 * A horizontal bar chart (spec M4-08 AC-5, AC-6; mockup `m4-06` "By source"): one link per row with its name and
 * numbers written above a bar split solid (confirmed) and faded (the rest). Bars are SVG, sized without `style`, and
 * grow from the left; not with reduced motion.
 */
const BarList = ({ id, title, line, column, label, rows }: BarListProps) => {
  const largest = largestOf(rows)
  return (
    <ChartCard id={id} title={title} line={line} column={column} rows={rows}>
      <ul aria-label={label} className="mt-4 grid gap-1">
        {rows.map((row) => (
          <li key={row.key}>
            <Bar row={row} largest={largest} />
          </li>
        ))}
      </ul>
    </ChartCard>
  )
}

const Bar = ({ row, largest }: { row: ChartRow; largest: number }) => {
  const { solid, faded, gap } = barParts(row, largest)
  const tone = TONES[row.tone]
  return (
    <Link
      href={row.href}
      aria-label={`${rowSummary(row)}. Open these leads.`}
      className="group/bar relative grid min-h-11 gap-1.5 rounded-md py-1.5 outline-offset-2 hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span className="flex items-baseline justify-between gap-3 text-sm">
        <span className="min-w-0 truncate">{row.name}</span>
        <span className="shrink-0 text-muted-foreground tabular-nums">
          <span className="font-semibold text-foreground">{row.handled}</span> · {row.confirmed} confirmed
        </span>
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 100 1"
        preserveAspectRatio="none"
        className="h-3 w-full origin-left transition-transform duration-500 ease-out motion-reduce:transition-none starting:scale-x-0"
      >
        <rect width={solid} height={1} className={tone.solid} />
        <rect x={solid + gap} width={faded} height={1} className={tone.faded} />
      </svg>
      <BarTip row={row} className="left-0" />
    </Link>
  )
}

export default BarList
