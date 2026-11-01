import { Badge } from '@/app/_components/ui/badge'

/** Badge tones from DESIGN.md. Features map their statuses to a tone and a label with a lookup object. */
export const STATUS_TONES = [
  'default',
  'secondary',
  'outline',
  'success',
  'warning',
  'info',
  'destructive',
  'inverse',
] as const

export type StatusTone = (typeof STATUS_TONES)[number]

type StatusBadgeProps = {
  tone: StatusTone
  label: string
  /** The raw API value (for example `won`), exposed as data-status for styling and tests. */
  status?: string
}

/** One badge for every business status (spec M0-05 AC-3). The tone picks a cva variant; no ternary in classes. */
const StatusBadge: React.FC<StatusBadgeProps> = ({ tone, label, status }) => (
  <Badge variant={tone} data-tone={tone} data-status={status}>
    {label}
  </Badge>
)

export default StatusBadge
