'use client'

import { ArrowLeft, Info, SearchX } from 'lucide-react'
import Link from 'next/link'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import { Button } from '@/app/_components/ui/button'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { TripRunStatus } from '@/app/admin/trip-runs/_components/TripRunRows'
import { useTripRun } from '@/hooks/use-trip-runs'
import { canSee, type Role, TRIP_RUNS_PAGE_LINK, tripRunPageLink } from '@/lib/auth'
import { EXPENSES_NOT_FOR_SALES } from '@/lib/expenses'
import { type TripRun, tripRunDates } from '@/lib/trip-runs'

import ExpenseForm from './ExpenseForm'
import InstallBanner from './InstallBanner'

/** Why a role that reads the run sees no form (AC-11, roles-and-routes.md section 4). */
const NOT_ADDING: Partial<Record<Role, string>> = {
  admin: 'Admins read expenses but do not add them. Super admins, accounts and operations add expenses.',
  sales: EXPENSES_NOT_FOR_SALES,
}

const NotFound = () => (
  <EmptyState
    icon={<SearchX />}
    title="Trip run not found"
    description="It may have been archived, or the link is wrong."
    action={
      <Button asChild variant="outline">
        <Link href={TRIP_RUNS_PAGE_LINK}>All trip runs</Link>
      </Button>
    }
  />
)

const Loading = () => (
  <section aria-label="Loading the trip run" aria-busy="true" className="mx-auto grid w-full max-w-xl gap-4">
    <Skeleton className="h-5 w-56" />
    <Skeleton className="h-9 w-48" />
    <Skeleton className="h-4 w-64 max-w-full" />
    <Skeleton className="h-96 rounded-2xl" />
  </section>
)

const RoleNote = ({ role }: { role: Role }) => (
  <p className="mt-6 flex items-start gap-3 rounded-2xl border bg-card p-4 text-sm text-card-foreground transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
    <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    {NOT_ADDING[role] ?? NOT_ADDING.sales}
  </p>
)

/** The run's back link, "Add expense", its status, dates and people (AC-2). */
const Header = ({ run }: { run: TripRun }) => (
  <>
    <Link
      href={tripRunPageLink(run.id)}
      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
      {run.title}
    </Link>
    <h1 className="mt-2 text-h2">Add expense</h1>
    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      <TripRunStatus run={run} />
      <span>{`${tripRunDates(run)} · ${run.peopleCount} people`}</span>
    </div>
  </>
)

type AddExpenseProps = { id: string; role: Role }

/**
 * "Add expense" on a phone (spec M6-03, mockup `m6-03` add view): the run's header, then the form for the roles that
 * add expenses; admin and sales read why there is none (AC-11). The API decides every save (Q2 A).
 */
const AddExpense = ({ id, role }: AddExpenseProps) => {
  const run = useTripRun(id)

  if (run.status === 'not-found') return <NotFound />
  if (run.status === 'error') {
    return (
      <ErrorState
        title="We could not load this trip run"
        message="We could not reach the server. Please try again in a minute."
        onRetry={run.retry}
      />
    )
  }
  if (run.status === 'loading') return <Loading />

  return (
    <div className="mx-auto w-full max-w-xl">
      <Header run={run.run} />
      {canSee(role, 'expense-adding') && (
        <>
          <InstallBanner />
          <ExpenseForm runId={id} />
        </>
      )}
      {!canSee(role, 'expense-adding') && <RoleNote role={role} />}
    </div>
  )
}

export default AddExpense
