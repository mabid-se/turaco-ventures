import type { LeadStatus } from '@/lib/leads'
import { cn } from '@/lib/utils'

/** Each status's colour on the board (mockup `m4-01` design C): the dot, and the share bar's fill. */
const DOT: Record<LeadStatus, string> = {
  new: 'bg-info',
  in_discussion: 'bg-warning',
  quoted: 'bg-secondary ring-1 ring-foreground/40',
  postponed: 'bg-muted-foreground',
  no_response: 'bg-muted-foreground',
  confirmed: 'bg-success',
  not_interested: 'bg-muted-foreground',
  cancelled: 'bg-destructive',
  invalid: 'bg-destructive',
}

export const BAR: Record<LeadStatus, string> = {
  new: 'accent-info',
  in_discussion: 'accent-warning',
  quoted: 'accent-foreground/30',
  postponed: 'accent-muted-foreground',
  no_response: 'accent-muted-foreground',
  confirmed: 'accent-success',
  not_interested: 'accent-muted-foreground',
  cancelled: 'accent-destructive',
  invalid: 'accent-destructive',
}

const StatusDot = ({ status, className }: { status: LeadStatus; className?: string }) => (
  <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-full', DOT[status], className)} />
)

export default StatusDot
