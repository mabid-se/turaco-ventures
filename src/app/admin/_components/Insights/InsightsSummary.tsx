import { type InsightsAnswer, insightsLeadsLink, monthLabel, rateLabel } from '@/lib/insights'
import { LEAD_SOURCE_LABELS } from '@/lib/leads'
import {
  BadgeCheck,
  CalendarDays,
  CircleCheck,
  Inbox,
  type LucideIcon,
  Route,
  Send,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

const TILE =
  'flex flex-col rounded-2xl border bg-card p-4 text-card-foreground shadow-sm transition duration-300 motion-reduce:transition-none starting:translate-y-2 starting:opacity-0'

type TileProps = { Icon: LucideIcon; label: string; value: ReactNode; line: string; href?: string }

/** One number (AC-3); a link when the leads list can show exactly what it counts (AC-6). Tiles fade up. */
const Tile = ({ Icon, label, value, line, href }: TileProps) => {
  const body = (
    <>
      <span className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {label}
      </span>
      <span className="mt-3 text-h2 tabular-nums">{value}</span>
      <span className="mt-1 text-xs text-muted-foreground">{line}</span>
    </>
  )
  if (!href) return <div className={TILE}>{body}</div>
  return (
    <Link href={href} className={`${TILE} hover:-translate-y-0.5 hover:shadow-md`}>
      {body}
    </Link>
  )
}

const plural = (count: number, one: string) => `${count} ${count === 1 ? one : `${one}s`}`

/** The highlights the API found; an empty one is left out, and "Most confirmed" is for admins only (AC-4). */
function highlightsOf({ highlights }: InsightsAnswer, isTeam: boolean) {
  const { bestMonth, topTrip, topSource, topPerson } = highlights
  return [
    bestMonth && {
      Icon: CalendarDays,
      label: 'Best month',
      text: `${monthLabel(bestMonth.month).long}, ${bestMonth.confirmed} confirmed`,
    },
    topTrip && { Icon: Route, label: 'Top trip', text: `${topTrip.title}, ${topTrip.confirmed} confirmed` },
    topSource && {
      Icon: Inbox,
      label: 'Top source',
      text: `${LEAD_SOURCE_LABELS[topSource.source]}, ${topSource.confirmed} confirmed`,
    },
    isTeam &&
      topPerson && {
        Icon: Trophy,
        label: 'Most confirmed',
        text: `${topPerson.name}, ${plural(topPerson.confirmed, 'lead')}`,
      },
  ].filter((item) => Boolean(item)) as { Icon: LucideIcon; label: string; text: string }[]
}

/** The five tiles and the highlights (spec M4-08 AC-3, AC-4, AC-6; mockup `m4-06`). */
const InsightsSummary = ({ answer, isTeam }: { answer: InsightsAnswer; isTeam: boolean }) => {
  const { team, period } = answer
  const highlights = highlightsOf(answer, isTeam)
  const tiles: TileProps[] = [
    {
      Icon: Users,
      label: 'Leads handled',
      value: team.handled,
      line: 'Received in the period',
      href: insightsLeadsLink(period, {}),
    },
    {
      Icon: CircleCheck,
      label: 'Confirmed',
      value: team.confirmed,
      line: `Out of ${team.handled} handled`,
      href: insightsLeadsLink(period, { confirmed: true }),
    },
    { Icon: TrendingUp, label: 'Success rate', value: rateLabel(team.successRate), line: 'Confirmed out of handled' },
    { Icon: Send, label: 'Quotations sent', value: team.quotationsSent, line: 'For these leads' },
    {
      Icon: BadgeCheck,
      label: 'Quotations accepted',
      value: team.quotationsAccepted,
      line: `Out of ${team.quotationsSent} sent`,
    },
  ]
  return (
    <>
      <ul aria-label="Numbers" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map((tile) => (
          <li key={tile.label} className="grid">
            <Tile {...tile} />
          </li>
        ))}
      </ul>
      {highlights.length > 0 && (
        <ul aria-label="Highlights" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {highlights.map(({ Icon, label, text }) => (
            <li key={label} className="flex items-start gap-3 rounded-xl bg-muted p-3 text-sm">
              <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span>
                <span className="block text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">
                  {label}
                </span>
                <span className="font-semibold">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default InsightsSummary
