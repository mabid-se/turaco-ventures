import { ChartColumn } from 'lucide-react'
import Link from 'next/link'
import { useId } from 'react'

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/app/_components/ui/table'
import { TripRunStatus } from '@/app/admin/trip-runs/_components/TripRunRows'
import { tripRunPageLink } from '@/lib/auth'
import { formatPKR } from '@/lib/format/formatPKR'
import type { ReportRow, TripRunsReport } from '@/lib/reports'
import { tripRunDates } from '@/lib/trip-runs'
import { countLabel } from '@/lib/utils'

type Totals = TripRunsReport['totals']
type Figures = Pick<ReportRow, 'expected' | 'received' | 'balanceDue' | 'spent' | 'profit' | 'expectedProfit'>

/** The columns in the mockup's order; the phone cards show the money first. */
const TABLE_FIGURES = [
  ['expected', 'Expected'],
  ['received', 'Received'],
  ['balanceDue', 'Balance due'],
  ['spent', 'Spent'],
  ['profit', 'Profit'],
  ['expectedProfit', 'Expected profit'],
] as const satisfies readonly (readonly [keyof Figures, string])[]
const CARD_FIGURES = [3, 1, 4, 0, 2, 5].map((index) => TABLE_FIGURES[index]!)

/** AC-5: "None" without a quotation; a loss reads "- PKR 25,000". */
const Amount = ({ amount }: { amount: number | null }) => {
  if (amount === null) return <span className="text-muted-foreground">None</span>
  return (
    <span data-tone={amount < 0 ? 'loss' : 'gain'} className="tabular-nums data-[tone=loss]:text-destructive">
      {formatPKR(amount)}
    </span>
  )
}

const RunLink = ({ row }: { row: ReportRow }) => (
  <Link
    href={tripRunPageLink(row.id)}
    className="font-semibold underline-offset-4 transition-colors hover:underline motion-reduce:transition-none"
  >
    {row.title}
  </Link>
)

/** "Farhan Malik · December 6th to 11th, 2026". */
const runLine = (row: ReportRow) => `${row.customerName} · ${tripRunDates(row)}`

const CardFigures = ({ figures }: { figures: Figures | Totals }) => (
  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm xs:grid-cols-3">
    {CARD_FIGURES.map(([key, label]) => (
      <div key={key}>
        <dt className="text-muted-foreground">{label}</dt>
        <dd className="font-semibold">
          <Amount amount={figures[key]} />
        </dd>
      </div>
    ))}
  </dl>
)

type RowsProps = { rows: ReportRow[]; totals: Totals; caption: string }

const RunsTable = ({ rows, totals, caption }: RowsProps) => (
  <div className="hidden lg:block">
    <Table>
      <TableCaption className="sr-only">{caption}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="min-w-64">Trip run</TableHead>
          <TableHead>Status</TableHead>
          {TABLE_FIGURES.map(([key, label]) => (
            <TableHead key={key} data-align="end">
              {label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell className="whitespace-normal">
              <RunLink row={row} />
              <span className="block text-sm text-muted-foreground">{runLine(row)}</span>
            </TableCell>
            <TableCell>
              <TripRunStatus run={row} />
            </TableCell>
            {TABLE_FIGURES.map(([key]) => (
              <TableCell key={key} data-align="end">
                <Amount amount={row[key]} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
      <TableFooter className="font-semibold">
        <TableRow>
          <TableHead scope="row" colSpan={2} className="text-sm tracking-normal text-foreground normal-case">
            {`Total, ${countLabel(totals.runCount, 'trip run')}`}
          </TableHead>
          {TABLE_FIGURES.map(([key]) => (
            <TableCell key={key} data-align="end">
              <Amount amount={totals[key]} />
            </TableCell>
          ))}
        </TableRow>
      </TableFooter>
    </Table>
  </div>
)

const RunCards = ({ rows, totals }: Omit<RowsProps, 'caption'>) => (
  <ul aria-label="Trip runs" className="divide-y lg:hidden">
    {rows.map((row) => (
      <li key={row.id} className="px-4 py-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <RunLink row={row} />
          <TripRunStatus run={row} />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{runLine(row)}</p>
        <CardFigures figures={row} />
      </li>
    ))}
    <li className="bg-muted px-4 py-4">
      <p className="font-semibold">{`Total, ${countLabel(totals.runCount, 'trip run')}`}</p>
      <CardFigures figures={totals} />
    </li>
  </ul>
)

const NoRuns = () => (
  <div className="flex flex-col items-center px-6 py-14 text-center transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
    <span className="grid size-14 place-items-center rounded-full bg-secondary text-secondary-foreground">
      <ChartColumn aria-hidden="true" className="size-7" />
    </span>
    <h3 className="mt-5 font-sans text-lg font-semibold">No trip runs start in this range</h3>
    <p className="mt-2 max-w-md text-muted-foreground">
      Pick other dates. The CSV of this range has the header and a Total line of zeros.
    </p>
  </div>
)

/** Spec M6-06 AC-5, AC-6, AC-8 (mockup `m6-04`): a table from 1024 px, cards below it, both ending with the total. */
const ReportRows = ({ rows, totals, caption }: RowsProps) => {
  const id = useId()
  return (
    <section aria-labelledby={id} className="rounded-2xl border bg-card text-card-foreground shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b p-5 sm:px-6">
        <h2 id={id} className="font-sans text-lg font-semibold">
          Trip runs
        </h2>
        {rows.length > 0 && <p className="text-sm text-muted-foreground">Oldest start first · every status</p>}
      </div>
      {rows.length === 0 && <NoRuns />}
      {rows.length > 0 && (
        <>
          <RunsTable rows={rows} totals={totals} caption={caption} />
          <RunCards rows={rows} totals={totals} />
          <p className="border-t px-5 py-3 text-sm text-muted-foreground sm:px-6">
            A run&apos;s figures count all its payments and expenses, whatever their date. Archived runs, payments and
            expenses never count.
          </p>
        </>
      )}
    </section>
  )
}

export default ReportRows
