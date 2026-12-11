import { Banknote, Check, Lock, Receipt, TrendingDown, TrendingUp } from 'lucide-react'
import { type ReactNode, useId } from 'react'

import EmptyState from '@/app/_components/shared/EmptyState'
import ErrorState from '@/app/_components/shared/ErrorState'
import MoneyText from '@/app/_components/shared/MoneyText'
import { Skeleton } from '@/app/_components/ui/skeleton'
import type { TripRunSummaryState } from '@/hooks/use-trip-runs'
import type { components } from '@/lib/api/generated/schema'
import { formatPKR } from '@/lib/format/formatPKR'
import { countLabel } from '@/lib/utils'

import SpentByCategory from './SpentByCategory'

type Summary = components['schemas']['TripRunSummaryDto']

const ICON = 'size-4 shrink-0'

/** AC-3 and the DESIGN.md summary card: a negative profit is a loss. */
const OUTCOME = {
  profit: { label: 'Profit', icon: <TrendingUp aria-hidden="true" className={ICON} /> },
  loss: { label: 'Loss', icon: <TrendingDown aria-hidden="true" className={ICON} /> },
}

type CardProps = { icon: ReactNode; label: string; note: string; children: ReactNode }

/** DESIGN.md "Summary card": a label with an icon, the figure, one muted line. */
const SummaryCard = ({ icon, label, note, children }: CardProps) => {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm transition-shadow hover:shadow-md"
    >
      <p id={id} className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        {icon}
        {label}
      </p>
      <p className="mt-3 font-heading text-h3 tabular-nums">{children}</p>
      <p className="mt-1 text-sm text-muted-foreground">{note}</p>
    </section>
  )
}

/** "2 payments", "1 expense", or "No payments yet" (AC-2). */
const countNote = (count: number, word: string) => (count === 0 ? `No ${word}s yet` : countLabel(count, word))

/** Payment figures are null for operations (API M6-05 AC-7), so these show only with them (AC-8). */
const ReceivedCard = ({ summary }: { summary: Summary }) => {
  if (summary.received === null) return null
  return (
    <SummaryCard
      icon={<Banknote aria-hidden="true" className={ICON} />}
      label="Received"
      note={countNote(summary.paymentCount ?? 0, 'payment')}
    >
      <MoneyText amount={summary.received} />
    </SummaryCard>
  )
}

const OutcomeCard = ({ summary }: { summary: Summary }) => {
  if (summary.profit === null) return null
  const tone = summary.profit < 0 ? 'loss' : 'profit'
  return (
    <SummaryCard icon={OUTCOME[tone].icon} label={OUTCOME[tone].label} note="Received minus spent">
      <span data-tone={tone} className="data-[tone=loss]:text-destructive data-[tone=profit]:text-success">
        {formatPKR(summary.profit)}
      </span>
    </SummaryCard>
  )
}

const Figure = ({ term, note, children }: { term: string; note?: string; children: ReactNode }) => (
  <div>
    <dt className="text-sm text-muted-foreground">{term}</dt>
    <dd className="mt-1 text-lg font-semibold tabular-nums">{children}</dd>
    {note && <p className="text-sm text-muted-foreground">{note}</p>}
  </div>
)

/** AC-4: at or below 0 the quotation is paid in full, as the Payments tab says it. */
const BalanceDue = ({ amount }: { amount: number | null }) => {
  if (amount === null || amount > 0) return <MoneyText amount={amount} />
  return (
    <span className="inline-flex items-center gap-1.5 text-success">
      <Check aria-hidden="true" className="size-4" />
      Fully paid
    </span>
  )
}

type QuotationProps = { summary: Summary; quotationNumber: string | null }

/** AC-4, AC-5 (Q4 A): the figures against the quotation, or why there are none. */
const AgainstQuotation = ({ summary, quotationNumber }: QuotationProps) => {
  const id = useId()
  if (summary.received === null) return null
  return (
    <section aria-labelledby={id} className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
      <h2 id={id} className="font-sans text-lg font-semibold">
        Against the quotation
      </h2>
      {summary.expected === null && (
        <p className="mt-3 text-muted-foreground">
          This run has no quotation, so there is no expected total, balance due or expected profit.
        </p>
      )}
      {summary.expected !== null && (
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <Figure term={`Expected (${quotationNumber ?? 'quotation'} total)`}>
            <MoneyText amount={summary.expected} />
          </Figure>
          <Figure term="Balance due">
            <BalanceDue amount={summary.balanceDue} />
          </Figure>
          <Figure term="Expected profit" note="Expected minus spent">
            <MoneyText amount={summary.expectedProfit} />
          </Figure>
        </dl>
      )}
    </section>
  )
}

const Loading = () => (
  <section aria-label="Loading the figures" aria-busy="true" className="grid gap-6">
    <div className="grid gap-4 sm:grid-cols-3">
      <Skeleton className="h-32 rounded-2xl" />
      <Skeleton className="h-32 rounded-2xl" />
      <Skeleton className="h-32 rounded-2xl" />
    </div>
    <Skeleton className="h-64 rounded-2xl" />
  </section>
)

type TripRunOverviewProps = { summary: TripRunSummaryState; quotationNumber: string | null }

/**
 * The Overview tab (spec M6-02, mockup `m6-02`): received, spent and profit or loss, the figures against the
 * quotation and spending by category, every one as the API sends it. Operations sees spending only (AC-8).
 */
const TripRunOverview = ({ summary: state, quotationNumber }: TripRunOverviewProps) => {
  if (state.status === 'loading') return <Loading />
  if (state.status === 'error') {
    return (
      <ErrorState
        title="We could not load the figures"
        message="We could not reach the server. Please try again in a minute."
        onRetry={state.retry}
      />
    )
  }
  if (state.status === 'forbidden') {
    return (
      <EmptyState
        icon={<Lock />}
        title={state.message}
        description="The figures show on the trip runs you look after."
      />
    )
  }
  if (state.status !== 'ready') return null

  const { summary } = state
  return (
    <div className="grid gap-6 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <div className="grid gap-4 sm:grid-cols-3">
        <ReceivedCard summary={summary} />
        <SummaryCard
          icon={<Receipt aria-hidden="true" className={ICON} />}
          label="Spent"
          note={countNote(summary.expenseCount, 'expense')}
        >
          <MoneyText amount={summary.spent} />
        </SummaryCard>
        <OutcomeCard summary={summary} />
      </div>
      <AgainstQuotation summary={summary} quotationNumber={quotationNumber} />
      <SpentByCategory summary={summary} />
      {summary.received === null && (
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          Money received, the balance and profit are for accounts and admins.
        </p>
      )}
    </div>
  )
}

export default TripRunOverview
