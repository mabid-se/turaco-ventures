import { type ChartRow, type ChartTone, rateLabel } from '@/lib/insights'
import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

/** Each tone's solid (confirmed) and faded (the rest) fill, and the tooltip-free legend swatches (DESIGN.md charts). */
export const TONES: Record<ChartTone, { solid: string; faded: string }> = {
  ocean: { solid: 'fill-chart-2', faded: 'fill-chart-2/60' },
  terracotta: { solid: 'fill-chart-5', faded: 'fill-chart-5/60' },
  navy: { solid: 'fill-chart-3', faded: 'fill-chart-3/60' },
  pine: { solid: 'fill-chart-4', faded: 'fill-chart-4/60' },
  grey: { solid: 'fill-muted-foreground', faded: 'fill-muted-foreground/40' },
}

/** The space between the two shades, in the bar's 100 units. */
export const GAP = 0.8

/** The confirmed and unconfirmed parts of a bar, in 100 units of the chart's largest row. */
export function barParts(row: ChartRow, largest: number) {
  const solid = (row.confirmed / largest) * 100
  const faded = ((row.handled - row.confirmed) / largest) * 100
  return { solid, faded, gap: solid > 0 && faded > 0 ? GAP : 0 }
}

export const largestOf = (rows: ChartRow[]) => Math.max(1, ...rows.map((row) => row.handled))

/** The hover and focus card of a bar (AC-5): its name, its numbers and where a click goes. */
export const BarTip = ({ row, className }: { row: ChartRow; className: string }) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute bottom-full z-20 mb-2 hidden w-max max-w-64 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md group-hover/bar:block group-focus-visible/bar:block ${className}`}
  >
    <span className="block font-semibold">{row.name}</span>
    <span className="mt-1 block tabular-nums">
      {row.handled} leads · {row.confirmed} confirmed ({rateLabel(row.successRate)})
    </span>
    <span className="mt-1 block text-muted-foreground">Click to open these leads</span>
  </span>
)

type ChartCardProps = { id: string; title: string; line: string; column: string; rows: ChartRow[]; children: ReactNode }

/** A chart's card (mockup `m4-06`): the title, its line and legend, the chart, then "Show as a table". */
const ChartCard = ({ id, title, line, column, rows, children }: ChartCardProps) => (
  <section aria-labelledby={`${id}-title`} className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm">
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div>
        <h3 id={`${id}-title`} className="font-sans text-base font-semibold">
          {title}
        </h3>
        <p className="text-sm text-muted-foreground">{line}</p>
      </div>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3 rounded-sm bg-muted-foreground" />
          Solid: confirmed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3 rounded-sm bg-muted-foreground/60" />
          Faded: not confirmed
        </span>
      </p>
    </div>
    {children}
    <details className="group/table mt-3 text-sm">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold details-marker:hidden">
        <ChevronDown className="size-4 transition-transform group-open/table:rotate-180" aria-hidden="true" />
        Show as a table
      </summary>
      <div className="overflow-x-auto">
        <table className="w-full min-w-md text-sm">
          <thead>
            <tr className="text-xs text-muted-foreground">
              <th scope="col" className="py-2 pr-4 text-left font-semibold">
                {column}
              </th>
              <th scope="col" className="py-2 pr-4 text-right font-semibold">
                Leads
              </th>
              <th scope="col" className="py-2 pr-4 text-right font-semibold">
                Confirmed
              </th>
              <th scope="col" className="py-2 text-right font-semibold">
                Success rate
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-t">
                <th scope="row" className="py-2 pr-4 text-left font-normal">
                  {row.name}
                </th>
                <td className="py-2 pr-4 text-right tabular-nums">{row.handled}</td>
                <td className="py-2 pr-4 text-right tabular-nums">{row.confirmed}</td>
                <td className="py-2 text-right tabular-nums">{rateLabel(row.successRate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  </section>
)

export default ChartCard
