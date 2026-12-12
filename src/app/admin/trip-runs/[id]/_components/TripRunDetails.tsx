import Link from 'next/link'
import type { ReactNode } from 'react'

import { quotationPageLink, TRIPS_PAGE_LINK } from '@/lib/auth'
import { formatDate } from '@/lib/format/formatDate'
import { startedFrom, type TripRun, tripRunDates } from '@/lib/trip-runs'

const LINK = 'font-semibold text-foreground underline underline-offset-4 hover:no-underline'

const Row = ({ term, children }: { term: string; children: ReactNode }) => (
  <div className="grid gap-1 px-5 py-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-1 lg:gap-1">
    <dt className="text-sm text-muted-foreground">{term}</dt>
    <dd className="min-w-0 wrap-break-word sm:col-span-2">{children}</dd>
  </div>
)

/** The quotation as a link, or the departure date, or "From scratch". */
const StartedFrom = ({ run }: { run: TripRun }) => {
  if (!run.quotation) return startedFrom(run)
  return (
    <Link href={quotationPageLink(run.quotation.id)} className={LINK}>
      {run.quotation.number}
    </Link>
  )
}

const Trip = ({ run }: { run: TripRun }) => {
  if (!run.trip) return 'None'
  return (
    <Link href={`${TRIPS_PAGE_LINK}/${encodeURIComponent(run.trip.id)}`} className={LINK}>
      {run.trip.title}
    </Link>
  )
}

/** The run's Details card (spec M6-01 AC-7, mockup `m6-02`): who, when, how many, where it started, and the notes. */
const TripRunDetails = ({ run }: { run: TripRun }) => (
  <section aria-labelledby="trip-run-details" className="rounded-2xl border bg-card text-card-foreground shadow-sm">
    <h2 id="trip-run-details" className="border-b px-5 py-4 font-sans text-lg font-semibold">
      Details
    </h2>
    <dl className="divide-y">
      <Row term="Customer">
        <span className="flex flex-wrap items-center gap-2">
          {run.customerName}
          {run.customer && <span className="text-sm text-muted-foreground">Has an account</span>}
        </span>
      </Row>
      <Row term="Dates">{tripRunDates(run)}</Row>
      <Row term="People">{run.peopleCount}</Row>
      <Row term="Started from">
        <StartedFrom run={run} />
      </Row>
      <Row term="Trip">
        <Trip run={run} />
      </Row>
      <Row term="Notes">
        <span className="whitespace-pre-line">{run.notes ?? 'None'}</span>
      </Row>
      <Row term="Created">{`${run.createdBy.name} on ${formatDate(run.createdAt)}`}</Row>
    </dl>
  </section>
)

export default TripRunDetails
