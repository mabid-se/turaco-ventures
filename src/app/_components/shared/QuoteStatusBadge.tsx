import StatusBadge, { type StatusTone } from '@/app/_components/shared/StatusBadge'

type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired'

/** The customer's words for each quotation status (mockups `m4-05`, `m5-02`: Valid and Declined, as approved). */
const BADGES: Record<QuoteStatus, { label: string; tone: StatusTone }> = {
  sent: { label: 'Valid', tone: 'info' },
  draft: { label: 'Draft', tone: 'secondary' },
  accepted: { label: 'Accepted', tone: 'success' },
  rejected: { label: 'Declined', tone: 'destructive' },
  expired: { label: 'Expired', tone: 'warning' },
}

/** A quotation's status as the customer reads it (spec M4-06, M5-01 AC-6, M5-02 AC-2). */
const QuoteStatusBadge = ({ status }: { status: QuoteStatus }) => (
  <StatusBadge tone={BADGES[status].tone} label={BADGES[status].label} status={status} />
)

export default QuoteStatusBadge
