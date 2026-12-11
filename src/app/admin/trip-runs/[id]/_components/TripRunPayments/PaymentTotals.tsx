import { Banknote, CircleCheck, Clock, FileText } from 'lucide-react'

import MoneyText from '@/app/_components/shared/MoneyText'
import SummaryCard from '@/app/admin/_components/SummaryCard'
import { balanceCard, type PaymentTotals as Totals } from '@/lib/payments'
import { countLabel } from '@/lib/utils'

const ICON = 'size-4 shrink-0'
const MISSING = 'text-muted-foreground'

type PaymentTotalsProps = { totals: Totals; count: number; quotationNumber: string | null }

/** The balance (Q2 B): the amount left, "Fully paid" with a check, or "None" without a quotation. */
const BalanceFigure = ({ totals }: { totals: Totals }) => {
  const { kind } = balanceCard(totals)
  if (kind === 'none') return <span className={MISSING}>None</span>
  if (kind === 'due') return <MoneyText amount={totals.balanceDue} />
  return (
    <span className="inline-flex items-center gap-2 text-success">
      <CircleCheck aria-hidden="true" className="size-6" />
      Fully paid
    </span>
  )
}

/**
 * The run's payment totals (spec M6-05 AC-2, DESIGN.md summary card): expected, received and the balance due, every
 * figure from the API.
 */
const PaymentTotals = ({ totals, count, quotationNumber }: PaymentTotalsProps) => {
  const hasQuotation = totals.expected !== null
  const expectedNote = hasQuotation ? `The ${quotationNumber ?? 'quotation'} total` : 'This run started from scratch'
  const receivedNote = count === 0 ? 'No payments yet' : countLabel(count, 'payment')
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <SummaryCard icon={<FileText aria-hidden="true" className={ICON} />} label="Expected" note={expectedNote}>
        {hasQuotation && <MoneyText amount={totals.expected} />}
        {!hasQuotation && <span className={MISSING}>No quotation</span>}
      </SummaryCard>
      <SummaryCard icon={<Banknote aria-hidden="true" className={ICON} />} label="Received" note={receivedNote}>
        <MoneyText amount={totals.received} />
      </SummaryCard>
      <SummaryCard
        icon={<Clock aria-hidden="true" className={ICON} />}
        label="Balance due"
        note={balanceCard(totals).note}
      >
        <BalanceFigure totals={totals} />
      </SummaryCard>
    </div>
  )
}

export default PaymentTotals
