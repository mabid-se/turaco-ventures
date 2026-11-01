import { formatPKR } from '@/lib/format/formatPKR'
import { cn } from '@/lib/utils'

type MoneyTextProps = {
  /** Whole rupees from the API, or null when the item has no public price. Never a total computed in the UI. */
  amount: number | null
  /** "From PKR 16,500" for starting prices. */
  from?: boolean
  className?: string
}

/** Every price on screen (spec M0-05 AC-2): formatPKR with tabular figures, or "Price on request". */
const MoneyText = ({ amount, from = false, className }: MoneyTextProps) => {
  if (amount === null || !Number.isFinite(amount)) {
    return <span className={className}>Price on request</span>
  }
  const prefix = from ? 'From ' : ''
  return <span className={cn('tabular-nums', className)}>{`${prefix}${formatPKR(amount)}`}</span>
}

export default MoneyText
