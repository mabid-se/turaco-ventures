'use client'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import DateRangeField from '@/app/_components/shared/form/DateRangeField'
import SegmentedControl from '@/app/_components/shared/SegmentedControl'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { type DashboardInsights, useDashboardInsights } from '@/hooks/use-dashboard-insights'
import {
  cityRows,
  type InsightsAnswer,
  type InsightsPeriod,
  monthRows,
  periodLine,
  type PeriodPreset,
  presetOf,
  presetPeriods,
  sourceRows,
  tripRows,
} from '@/lib/insights'
import { ChartNoAxesColumn } from 'lucide-react'
import { useState } from 'react'

import BarList from './BarList'
import InsightsSummary from './InsightsSummary'
import MonthChart from './MonthChart'
import PeopleTable from './PeopleTable'

const PERIODS: { value: PeriodPreset; label: string }[] = [
  { value: 'month', label: 'This month' },
  { value: 'quarter', label: 'Last 3 months' },
  { value: 'year', label: 'This year' },
  { value: 'custom', label: 'Custom' },
]

const TOO_LONG = 'A period can be up to 24 months. Choose a shorter one.'

type InsightsProps = {
  /** The period from the address, or null for this month (the API's default). */
  initial: InsightsPeriod | null
  /** Today on the Pakistan calendar, `YYYY-MM-DD`, for the period buttons. */
  today: string
  /** The super admin and admins: the team line, the People table and "Most confirmed" (AC-4). */
  isTeam: boolean
}

/**
 * The dashboard's "Insights" section (spec M4-08 AC-1 to AC-8; mockup `m4-06`): the period buttons and, for Custom,
 * a date range field; the line saying whose leads and which days; then the numbers, or the loading, empty, error and
 * no-access states. Every number comes from the API.
 */
const Insights = ({ initial, today, isTeam }: InsightsProps) => {
  const insights = useDashboardInsights(initial)
  const [isCustom, setCustom] = useState(presetOf(initial, today) === 'custom')
  const [range, setRange] = useState(isCustom ? initial : null)
  const pressed = isCustom ? 'custom' : presetOf(insights.period, today)

  const press = (preset: PeriodPreset) => {
    setCustom(preset === 'custom')
    if (preset === 'custom') return
    insights.choose(preset === 'month' ? null : presetPeriods(today)[preset])
  }
  const pick = (next: InsightsPeriod) => {
    setRange(next)
    insights.choose(next)
  }

  return (
    <section aria-labelledby="insights-title" aria-busy={insights.status === 'loading'} className="mt-10">
      <div className="flex flex-wrap items-start gap-3">
        <h2 id="insights-title" className="mr-auto text-h3">
          Insights
        </h2>
        {isCustom && (
          <div className="order-last w-full sm:order-0 sm:w-80">
            <DateRangeField
              label="Dates"
              hideLabel
              value={range}
              month={today}
              onChange={pick}
              error={insights.periodError ? TOO_LONG : undefined}
            />
          </div>
        )}
        <SegmentedControl label="Period" options={PERIODS} value={pressed} onChange={press} />
      </div>
      <ScopeLine insights={insights} isTeam={isTeam} />
      <div className="mt-6">
        <Body insights={insights} isTeam={isTeam} />
      </div>
    </section>
  )
}

const ScopeLine = ({ insights, isTeam }: { insights: DashboardInsights; isTeam: boolean }) => {
  if (insights.status !== 'ready') return null
  const who = isTeam ? 'The whole team, from the leads received' : 'Your leads only, received'
  return <p className="mt-1 text-sm text-muted-foreground">{`${who} ${periodLine(insights.answer.period)}.`}</p>
}

const Body = ({ insights, isTeam }: { insights: DashboardInsights; isTeam: boolean }) => {
  if (insights.status === 'loading') return <InsightsSkeleton />
  if (insights.status === 'forbidden') {
    return <p className="rounded-2xl border bg-card p-5 text-muted-foreground">Your role cannot see lead insights.</p>
  }
  if (insights.status === 'error') {
    return (
      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <ErrorState
          title="We could not load the insights"
          message="We could not reach the server. Please try again in a minute."
          onRetry={insights.retry}
        />
      </div>
    )
  }
  if (insights.answer.team.handled === 0) {
    return (
      <div className="rounded-2xl border bg-card shadow-sm">
        <EmptyState
          icon={<ChartNoAxesColumn />}
          title="No leads in this period"
          description="Choose a longer period to see the numbers, or check back once leads come in."
        />
      </div>
    )
  }
  return <Numbers answer={insights.answer} isTeam={isTeam} />
}

const Numbers = ({ answer, isTeam }: { answer: InsightsAnswer; isTeam: boolean }) => (
  <div className="grid gap-6">
    <InsightsSummary answer={answer} isTeam={isTeam} />
    {isTeam && <PeopleTable answer={answer} />}
    {answer.byMonth.length > 1 && <MonthChart rows={monthRows(answer)} />}
    <div className="grid gap-6 lg:grid-cols-2">
      <BarList
        id="trip"
        title="By trip"
        line="The trips the leads asked about."
        column="Trip"
        label="Leads by trip"
        rows={tripRows(answer)}
      />
      <BarList
        id="source"
        title="By source"
        line="Where the leads came from."
        column="Source"
        label="Leads by source"
        rows={sourceRows(answer)}
      />
      <BarList
        id="city"
        title="By city"
        line="Where the customers live."
        column="City"
        label="Leads by city"
        rows={cityRows(answer)}
      />
    </div>
  </div>
)

const InsightsSkeleton = () => (
  <div aria-hidden="true" className="grid gap-6">
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {[1, 2, 3, 4, 5].map((key) => (
        <Skeleton key={key} className="h-28 rounded-2xl" />
      ))}
    </div>
    <div className="grid gap-6 lg:grid-cols-2">
      <Skeleton className="h-64 rounded-2xl" />
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  </div>
)

export default Insights
