'use client'

import { Button } from '@/app/_components/ui/button'
import type { QuotationBuilderState } from '@/hooks/use-quotation-builder'
import { formatPKR } from '@/lib/format/formatPKR'
import type { PricedLine } from '@/lib/quotation-builder'

import { MoneyField, servicePath } from './BuilderFields'

type PriceFieldProps = {
  builder: QuotationBuilderState
  index: number
  field: 'unitPrice' | 'childUnitPrice'
  label: string
  /** The API's line for this price, when it has answered. */
  line?: PricedLine
  /** "Rate on May 6th, 2027" or "Departure price": what the line's price is called. */
  rateName: string
  /** Said while the API has no line for this price yet. */
  emptyHint: string
}

/**
 * A service's price (spec M4-03 AC-5): empty uses the API's rate, named under the box; a typed price is "Your price,
 * for this quotation only." with "Use the rate" to go back. The super admin also sees a hotel or vehicle cost (AC-8).
 */
const PriceField = ({ builder, index, field, label, line, rateName, emptyHint }: PriceFieldProps) => {
  const name = servicePath(index, field)
  const typed = (builder.values.services[index]?.[field] ?? '').trim() !== ''
  const rate = line ? `${rateName}: ${formatPKR(line.unitPrice)}. Leave empty to use it.` : emptyHint
  const cost = builder.canSeeCost ? line?.unitCost : undefined
  return (
    <div className="flex flex-col gap-2">
      <MoneyField
        builder={builder}
        name={name}
        label={label}
        description={(typed && 'Your price, for this quotation only.') || rate}
      />
      {typed && (
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto w-fit p-0"
          onClick={() => builder.form.setValue(name, '', { shouldDirty: true })}
        >
          Use the rate
        </Button>
      )}
      {typeof cost === 'number' && <p className="text-sm text-muted-foreground">{`Cost ${formatPKR(cost)}`}</p>}
    </div>
  )
}

export default PriceField
