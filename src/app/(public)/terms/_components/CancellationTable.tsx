import { formatPKR } from '@/lib/format/formatPKR'
import { cn } from '@/lib/utils'

/** The example payment in the table's last column. */
const EXAMPLE_PAID = 20000

/**
 * The owner's cancellation charges, read as Decision Q6 of spec M1-07: the share of the registration fee we keep,
 * by how early the traveller cancels.
 */
const CANCELLATION_ROWS = [
  { when: '7 days or more before the trip', kept: 10 },
  { when: '3 to 6 days before', kept: 30 },
  { when: 'Less than 3 days, more than 24 hours', kept: 50 },
  { when: '24 hours or less, or not showing up', kept: 100 },
]

const CELL = 'border-t px-3 py-2.5 align-top'

/** The terms page's cancellation table (spec M1-07 AC-10), with the refund of PKR 20,000 paid as a worked example. */
const CancellationTable = () => (
  <div className="overflow-x-auto rounded-xl border">
    <table className="w-full text-left text-sm">
      <caption className="sr-only">Cancellation charges, with PKR 20,000 paid as an example</caption>
      <thead className="bg-muted text-foreground">
        <tr>
          <th scope="col" className="px-3 py-2.5 font-semibold">
            When you cancel
          </th>
          <th scope="col" className="px-3 py-2.5 font-semibold">
            We keep
          </th>
          <th scope="col" className="px-3 py-2.5 font-semibold">
            Refund of {formatPKR(EXAMPLE_PAID)} paid
          </th>
        </tr>
      </thead>
      <tbody>
        {CANCELLATION_ROWS.map((row) => (
          <tr key={row.when}>
            <td className={CELL}>{row.when}</td>
            <td className={CELL}>{row.kept}%</td>
            <td className={cn(CELL, 'tabular-nums')}>{formatPKR((EXAMPLE_PAID * (100 - row.kept)) / 100)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

export default CancellationTable
