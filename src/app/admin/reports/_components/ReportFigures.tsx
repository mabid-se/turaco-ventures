import { Banknote, Compass, Receipt, TrendingUp } from 'lucide-react'
import { useId } from 'react'

import MoneyText from '@/app/_components/shared/MoneyText'
import SummaryCard from '@/app/admin/_components/SummaryCard'
import { formatPKR } from '@/lib/format/formatPKR'
import { quotedRunCount, type TripRunsReport } from '@/lib/reports'
import { countLabel } from '@/lib/utils'

const ICON = 'size-4 shrink-0'

/** AC-3: the range's runs, received, spent and profit, every figure from the API's totals. */
const ReportCards = ({ totals, phrase }: { totals: TripRunsReport['totals']; phrase: string }) => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <SummaryCard icon={<Compass aria-hidden="true" className={ICON} />} label="Trip runs" note={`Starting ${phrase}`}>
      {totals.runCount}
    </SummaryCard>
    <SummaryCard
      icon={<Banknote aria-hidden="true" className={ICON} />}
      label="Received"
      note="Every payment on these runs"
    >
      <MoneyText amount={totals.received} />
    </SummaryCard>
    <SummaryCard
      icon={<Receipt aria-hidden="true" className={ICON} />}
      label="Spent"
      note="Every expense on these runs"
    >
      <MoneyText amount={totals.spent} />
    </SummaryCard>
    <SummaryCard icon={<TrendingUp aria-hidden="true" className={ICON} />} label="Profit" note="Received minus spent">
      <span data-tone={totals.profit < 0 ? 'loss' : 'gain'} className="text-success data-[tone=loss]:text-destructive">
        {formatPKR(totals.profit)}
      </span>
    </SummaryCard>
  </div>
)

const Figure = ({ term, amount }: { term: string; amount: number }) => (
  <div>
    <dt className="text-sm text-muted-foreground">{term}</dt>
    <dd className="mt-1 text-lg font-semibold">
      <MoneyText amount={amount} />
    </dd>
  </div>
)

/** AC-4 (Q1 A): the quotation totals, over the runs that have a quotation; hidden when none has one. */
const AgainstQuotations = ({ report }: { report: TripRunsReport }) => {
  const id = useId()
  const quoted = quotedRunCount(report.data)
  if (quoted === 0) return null
  const { totals } = report
  return (
    <section aria-labelledby={id} className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={id} className="font-sans text-lg font-semibold">
          Against the quotations
        </h2>
        <p className="text-sm text-muted-foreground">{`Only the ${countLabel(quoted, 'run')} with a quotation`}</p>
      </div>
      <dl className="mt-4 grid gap-4 sm:grid-cols-3">
        <Figure term="Expected" amount={totals.expected} />
        <Figure term="Balance due" amount={totals.balanceDue} />
        <Figure term="Expected profit" amount={totals.expectedProfit} />
      </dl>
    </section>
  )
}

type ReportFiguresProps = { report: TripRunsReport; phrase: string }

/** Spec M6-06 AC-3, AC-4 (mockup `m6-04`): the cards, then the figures against the quotations. */
const ReportFigures = ({ report, phrase }: ReportFiguresProps) => (
  <>
    <ReportCards totals={report.totals} phrase={phrase} />
    <AgainstQuotations report={report} />
  </>
)

export default ReportFigures
