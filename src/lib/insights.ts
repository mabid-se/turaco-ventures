import type { components } from '@/lib/api/generated/schema'
import { formatCalendarDate, formatCalendarRange, isCalendarDate } from '@/lib/format/formatCalendarDate'
import { LEADS_PAGE_LINK } from '@/lib/auth'
import { type ChipFilter, DEFAULT_INBOX, leadInboxSearch } from '@/lib/lead-inbox'
import { LEAD_SOURCE_LABELS, type LeadSource } from '@/lib/leads'

// Dashboard insights (spec M4-08): the period, its words and the leads-list links. The API counts; nothing here does.

export type InsightsAnswer = components['schemas']['DashboardInsightsResponseDto']
export type InsightsPeriod = { from: string; to: string }
export type PeriodPreset = 'month' | 'quarter' | 'year' | 'custom'

/** The API refuses a period touching more than 24 calendar months (API M4-08). */
const MAX_PERIOD_MONTHS = 24

const pad = (value: number) => String(value).padStart(2, '0')
/** `YYYY-MM-DD` of a UTC date; month arithmetic runs in UTC so no time zone moves a day. */
const isoDay = (date: Date) => `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
const lastDayOf = (year: number, month: number) => isoDay(new Date(Date.UTC(year, month + 1, 0)))
const monthIndex = (day: string) => Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7)) - 1

/** This month, the last 3 months (this one included) and this year, from the Pakistan day. */
export function presetPeriods(today: string): Record<Exclude<PeriodPreset, 'custom'>, InsightsPeriod> {
  const year = Number(today.slice(0, 4))
  const month = Number(today.slice(5, 7)) - 1
  const monthEnd = lastDayOf(year, month)
  return {
    month: { from: `${today.slice(0, 7)}-01`, to: monthEnd },
    quarter: { from: isoDay(new Date(Date.UTC(year, month - 2, 1))), to: monthEnd },
    year: { from: `${year}-01-01`, to: `${year}-12-31` },
  }
}

/** The pressed period button; no period in the address is this month (the API's default). */
export function presetOf(period: InsightsPeriod | null, today: string): PeriodPreset {
  if (period === null) return 'month'
  const presets = presetPeriods(today)
  const match = (Object.keys(presets) as (keyof typeof presets)[]).find(
    (key) => presets[key].from === period.from && presets[key].to === period.to,
  )
  return match ?? 'custom'
}

/** Both days from the address, real and in order, or null (this month). */
export function parseInsightsPeriod(params: URLSearchParams): InsightsPeriod | null {
  const from = params.get('from') ?? ''
  const to = params.get('to') ?? ''
  if (!isCalendarDate(from) || !isCalendarDate(to) || from > to) return null
  return { from, to }
}

export const insightsSearch = (period: InsightsPeriod | null) =>
  period === null ? '' : `?${new URLSearchParams(period).toString()}`

export const isPeriodTooLong = (period: InsightsPeriod) =>
  monthIndex(period.to) - monthIndex(period.from) + 1 > MAX_PERIOD_MONTHS

/** The period in short words, as the heading's line says it. */
export const periodLine = ({ from, to }: InsightsPeriod) => formatCalendarRange(from, to)

/** "September 2026", "Sep" and "S" (phones) for a `YYYY-MM` month. */
export function monthLabel(month: string) {
  const long = formatCalendarDate(`${month}-01`).replace(/ 1st,/, '')
  return { long, short: long.slice(0, 3), letter: long.slice(0, 1) }
}

export const rateLabel = (rate: number | null) => (rate === null ? '-' : `${rate}%`)

export type InsightsFilter = {
  assignee?: string
  source?: LeadSource
  trip?: ChipFilter
  cityIs?: ChipFilter
  month?: string
  confirmed?: boolean
}

const none = (): ChipFilter => ({ values: [], mode: 'include' })

/**
 * The leads list showing exactly the leads a number counts (API M4-08 AC-9, M4-14 AC-7): the received days, the
 * filter, and invalid leads left out (or only confirmed ones for the Confirmed tile). A month stays inside the period.
 */
export function insightsLeadsLink(period: InsightsPeriod, filter: InsightsFilter): string {
  let { from, to } = period
  if (filter.month) {
    const month = monthIndex(`${filter.month}-01`)
    const monthStart = `${filter.month}-01`
    const monthEnd = lastDayOf(Math.floor(month / 12), month % 12)
    from = monthStart > from ? monthStart : from
    to = monthEnd < to ? monthEnd : to
  }
  const status = filter.confirmed
    ? { values: ['confirmed' as const], mode: 'include' as const }
    : { values: ['invalid' as const], mode: 'exclude' as const }
  const state = {
    ...DEFAULT_INBOX,
    status,
    assignee: filter.assignee ? { values: [filter.assignee], mode: 'include' as const } : none(),
    source: filter.source ? { values: [filter.source], mode: 'include' as const } : none(),
    trip: filter.trip ?? none(),
    cityIs: filter.cityIs ?? none(),
    createdFrom: from,
    createdTo: to,
  }
  return `${LEADS_PAGE_LINK}${leadInboxSearch(state as typeof DEFAULT_INBOX)}`
}

/** The chart colours in their fixed order (DESIGN.md): ocean, terracotta, navy, pine; grey for "none" and "other". */
export type ChartTone = 'ocean' | 'terracotta' | 'navy' | 'pine' | 'grey'
const TONES: ChartTone[] = ['ocean', 'terracotta', 'navy', 'pine']

export type ChartRow = {
  key: string
  name: string
  handled: number
  confirmed: number
  successRate: number | null
  href: string
  tone: ChartTone
}

type Counted = Pick<ChartRow, 'handled' | 'confirmed' | 'successRate'>
type Named = Counted & { key: string; name: string; filter: InsightsFilter; grey?: boolean }

const rowsOf = (answer: InsightsAnswer, named: Named[]): ChartRow[] =>
  named.map(({ filter, grey, ...row }, index) => ({
    ...row,
    href: insightsLeadsLink(answer.period, filter),
    tone: grey ? 'grey' : TONES[index % TONES.length]!,
  }))

/** The value a top row stands for in the list's filter: its id or city, or `none`. */
const topValues = <Row extends { isOther: boolean }>(rows: Row[], value: (row: Row) => string | null) =>
  rows.filter((row) => !row.isOther).map((row) => value(row) ?? 'none')

const pick = (values: string[], mode: 'include' | 'exclude' = 'include') => ({ values, mode })

/** "By trip": the top 10, "No trip chosen" and "Other trips" (the top ones excluded). */
export function tripRows(answer: InsightsAnswer): ChartRow[] {
  const top = topValues(answer.byTrip, (row) => row.tripId)
  return rowsOf(
    answer,
    answer.byTrip.map((row) => {
      const counted = { handled: row.handled, confirmed: row.confirmed, successRate: row.successRate }
      if (row.isOther)
        return { ...counted, key: 'other', name: 'Other trips', grey: true, filter: { trip: pick(top, 'exclude') } }
      if (!row.tripId)
        return { ...counted, key: 'none', name: 'No trip chosen', grey: true, filter: { trip: pick(['none']) } }
      return { ...counted, key: row.tripId, name: row.title ?? '', filter: { trip: pick([row.tripId]) } }
    }),
  )
}

/** "By city": the top 10 exact cities, "No city given" and "Other cities". */
export function cityRows(answer: InsightsAnswer): ChartRow[] {
  const top = topValues(answer.byCity, (row) => row.city)
  return rowsOf(
    answer,
    answer.byCity.map((row) => {
      const counted = { handled: row.handled, confirmed: row.confirmed, successRate: row.successRate }
      if (row.isOther)
        return { ...counted, key: 'other', name: 'Other cities', grey: true, filter: { cityIs: pick(top, 'exclude') } }
      if (!row.city)
        return { ...counted, key: 'none', name: 'No city given', grey: true, filter: { cityIs: pick(['none']) } }
      return { ...counted, key: row.city, name: row.city, filter: { cityIs: pick([row.city]) } }
    }),
  )
}

/** "By source": every source, named as the leads list names it. */
export const sourceRows = (answer: InsightsAnswer): ChartRow[] =>
  rowsOf(
    answer,
    answer.bySource.map(({ source, handled, confirmed, successRate }) => ({
      key: source,
      name: LEAD_SOURCE_LABELS[source],
      handled,
      confirmed,
      successRate,
      filter: { source },
    })),
  )

/** "Month by month": every month of the period, all ocean. */
export const monthRows = (answer: InsightsAnswer): ChartRow[] =>
  answer.byMonth.map(({ month, handled, confirmed, successRate }) => ({
    key: month,
    name: monthLabel(month).long,
    handled,
    confirmed,
    successRate,
    href: insightsLeadsLink(answer.period, { month }),
    tone: 'ocean',
  }))

/** "September 2026: 41 leads, 10 confirmed (24%)", the bar's name for screen readers and its tooltip. */
export const rowSummary = (row: Pick<ChartRow, 'name' | 'handled' | 'confirmed' | 'successRate'>) =>
  `${row.name}: ${row.handled} ${row.handled === 1 ? 'lead' : 'leads'}, ${row.confirmed} confirmed${row.successRate === null ? '' : ` (${row.successRate}%)`}`
