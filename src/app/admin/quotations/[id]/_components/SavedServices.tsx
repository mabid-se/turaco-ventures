import DataTable, { type DataTableColumn } from '@/app/_components/shared/DataTable'
import MoneyText from '@/app/_components/shared/MoneyText'
import type { QuotationDetail } from '@/lib/quotation-builder'

import { Amount, CostAndMargin } from '../../_components/QuotationTotals'

type Line = QuotationDetail['items'][number]

const UnitCost = ({ line }: { line: Line }) => {
  if (typeof line.unitCost !== 'number') return <span className="text-muted-foreground">None</span>
  return <MoneyText amount={line.unitCost} />
}

const COLUMNS: DataTableColumn<Line>[] = [
  { id: 'description', header: 'Description', cell: (line) => line.description },
  { id: 'quantity', header: 'Qty', align: 'end', cell: (line) => line.quantity },
  { id: 'unitPrice', header: 'Unit price', align: 'end', cell: (line) => <MoneyText amount={line.unitPrice} /> },
  { id: 'total', header: 'Total', align: 'end', cell: (line) => <MoneyText amount={line.lineTotal} /> },
]

/** The super admin also sees each line's cost, before its total (decision 30). */
const WITH_COST: DataTableColumn<Line>[] = [
  ...COLUMNS.slice(0, 3),
  { id: 'unitCost', header: 'Unit cost', align: 'end', cell: (line) => <UnitCost line={line} /> },
  ...COLUMNS.slice(3),
]

type Props = { quotation: QuotationDetail; canSeeCost: boolean }

/** The saved services, priced by the server (spec M4-11 AC-4). Nothing is added up here. */
export const ServicesTable = ({ quotation, canSeeCost }: Props) => (
  <section aria-labelledby="saved-services" className="rounded-2xl border bg-card text-card-foreground shadow-sm">
    <h2 id="saved-services" className="border-b px-5 py-3 font-sans text-base font-semibold">
      Services
    </h2>
    <DataTable
      caption="Services"
      columns={canSeeCost ? WITH_COST : COLUMNS}
      rows={quotation.items}
      getRowId={(line) => line.id}
      empty={{ title: 'No services', description: '' }}
    />
  </section>
)

/** The saved totals beside the read view (spec M4-11 AC-4): each line, subtotal, discount and total from the API. */
const SavedTotals = ({ quotation, canSeeCost }: Props) => (
  <section
    aria-labelledby="saved-totals"
    className="flex flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm"
  >
    <h2 id="saved-totals" className="font-sans text-base font-semibold">
      Totals
    </h2>
    <ul aria-label="Services" className="flex flex-col gap-2 text-sm">
      {quotation.items.map((line) => (
        <li key={line.id} className="flex justify-between gap-3">
          <span className="min-w-0">{line.description}</span>
          <MoneyText amount={line.lineTotal} className="shrink-0" />
        </li>
      ))}
    </ul>
    <dl className="flex flex-col gap-2 border-t pt-3">
      <Amount term="Subtotal" amount={quotation.subtotal} />
      <Amount term="Discount" amount={quotation.discount} />
      <Amount term="Total" amount={quotation.total} strong />
    </dl>
    {canSeeCost && <CostAndMargin costTotal={quotation.costTotal} margin={quotation.margin} />}
  </section>
)

export default SavedTotals
