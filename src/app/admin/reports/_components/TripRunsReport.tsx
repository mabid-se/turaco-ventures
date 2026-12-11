'use client'

import { CalendarDays, CircleAlert } from 'lucide-react'

import DateRangeChip from '@/app/_components/shared/DateRangeChip'
import ErrorState from '@/app/_components/shared/ErrorState'
import { Skeleton } from '@/app/_components/ui/skeleton'
import SpentByCategory from '@/app/admin/_components/SpentByCategory'
import { useReportRange, useTripRunsReport } from '@/hooks/use-reports'
import { rangePhrase, type ReportRange, reportPresets, type TripRunsReport as Report } from '@/lib/reports'
import { countLabel } from '@/lib/utils'

import DownloadCsv from './DownloadCsv'
import ReportFigures from './ReportFigures'
import ReportRows from './ReportRows'

const Loading = () => (
  <section aria-label="Loading the report" aria-busy="true">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[1, 2, 3, 4].map((card) => (
        <Skeleton key={card} className="h-32 rounded-2xl" />
      ))}
    </div>
    <Skeleton className="mt-6 h-80 rounded-2xl" />
  </section>
)

/** AC-9: the API refused the range (more than 366 days). */
const ShorterRange = () => (
  <div className="flex flex-col items-center rounded-2xl border border-dashed px-6 py-14 text-center transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
    <span className="grid size-14 place-items-center rounded-full bg-secondary text-secondary-foreground">
      <CalendarDays aria-hidden="true" className="size-7" />
    </span>
    <h2 className="mt-5 font-sans text-lg font-semibold">Pick a shorter range</h2>
    <p className="mt-2 max-w-md text-muted-foreground">A report covers up to 366 days, for example one year.</p>
  </div>
)

const Ready = ({ report, range }: { report: Report; range: ReportRange }) => {
  const phrase = rangePhrase(range)
  return (
    <div className="grid gap-6 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <ReportFigures report={report} phrase={phrase} />
      <ReportRows
        rows={report.data}
        totals={report.totals}
        caption={`Trip runs that start ${phrase}, with a total line`}
      />
      {report.data.length > 0 && (
        <SpentByCategory
          rows={report.spentByCategory}
          spent={report.totals.spent}
          note={`These ${countLabel(report.totals.runCount, 'run')} · highest first`}
        />
      )}
    </div>
  )
}

type TripRunsReportProps = { initial: ReportRange; today: string }

/**
 * `/admin/reports` (spec M6-06, mockup `m6-04`): the trip runs that start in the range, with their money, the range's
 * totals and spending by category, and the CSV of the same report. Every figure comes from the API.
 */
const TripRunsReport = ({ initial, today }: TripRunsReportProps) => {
  const { value, range, change } = useReportRange(initial)
  const report = useTripRunsReport(range)
  const refused = report.status === 'refused'

  return (
    <>
      <h1 className="text-h2">Reports</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Trip runs that start in the range, with the money received and spent on each.
      </p>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-5">
        <div className="grid gap-2">
          <p className="text-sm font-semibold">Trip runs that start</p>
          <DateRangeChip
            name="Dates"
            summary="Trip runs that start"
            value={value}
            month={today}
            presets={reportPresets(today)}
            onChange={change}
          />
          {refused && (
            <p role="alert" className="flex items-center gap-1.5 text-sm text-destructive">
              <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
              {report.message}
            </p>
          )}
        </div>
        {report.status === 'ready' && <DownloadCsv range={range} />}
      </div>
      <div className="mt-6">
        {report.status === 'loading' && <Loading />}
        {refused && <ShorterRange />}
        {report.status === 'error' && (
          <ErrorState
            title="We could not load the report"
            message="We could not reach the server. Please try again in a minute."
            onRetry={report.retry}
          />
        )}
        {report.status === 'ready' && <Ready report={report.report} range={range} />}
      </div>
    </>
  )
}

export default TripRunsReport
