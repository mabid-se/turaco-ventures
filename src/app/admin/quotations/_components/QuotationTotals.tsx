'use client'

import MoneyText from '@/app/_components/shared/MoneyText'
import { Button } from '@/app/_components/ui/button'
import type { QuotationBuilderState } from '@/hooks/use-quotation-builder'
import { CircleAlert, EyeOff, LoaderCircle } from 'lucide-react'
import { type ReactNode, useId } from 'react'

type TotalsProps = { builder: QuotationBuilderState; headingLevel?: 'h2' | 'h3'; children?: ReactNode }

/** A term and its amount; the amount is named by its term, so "Total" can be read on its own. */
export const Amount = ({ term, amount, strong = false }: { term: string; amount: number; strong?: boolean }) => {
  const id = useId()
  return (
    <div
      data-strong={strong}
      className="flex justify-between gap-3 data-[strong=true]:text-lg data-[strong=true]:font-semibold"
    >
      <dt id={id}>{term}</dt>
      <dd aria-labelledby={id}>
        <MoneyText amount={amount} />
      </dd>
    </div>
  )
}

/** Why there are no totals: a 400 (AC-7), a failure with Try again, or nothing priced yet (Q3 A). */
const NoTotals = ({ builder }: { builder: QuotationBuilderState }) => {
  const { failure, retry } = builder.totals
  if (failure === 'failed') {
    return (
      <div role="alert" className="flex flex-col items-start gap-2 text-sm text-destructive">
        <p className="flex gap-1.5">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          We could not update the totals.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={retry}>
          Try again
        </Button>
      </div>
    )
  }
  if (failure === 'invalid') {
    return (
      <p role="alert" className="flex gap-1.5 text-sm text-destructive">
        <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Fix the marked fields to see the totals.
      </p>
    )
  }
  return <p className="text-sm text-muted-foreground">The totals show once a service has its choices.</p>
}

/** The super admin's cost and margin (AC-8, and the M4-11 read view); never shown to other roles. */
export const CostAndMargin = ({ costTotal, margin }: { costTotal?: number | null; margin?: number | null }) => (
  <div className="flex flex-col gap-2 rounded-lg bg-muted/60 p-3 text-sm">
    <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
      <EyeOff aria-hidden="true" className="size-3.5" />
      Only you see this
    </p>
    {typeof costTotal === 'number' && typeof margin === 'number' ? (
      <dl className="flex flex-col gap-1">
        <Amount term="Cost total" amount={costTotal} />
        <Amount term="Margin" amount={margin} />
      </dl>
    ) : (
      <p>Cost and margin: not known</p>
    )}
  </div>
)

/**
 * The totals beside the builder (spec M4-03 AC-6 to AC-8): every line, subtotal, discount and total from the API's
 * latest answer (or the saved draft's), never added up here. `children` is the save button and its notice.
 */
const QuotationTotals = ({ builder, headingLevel: Heading = 'h2', children }: TotalsProps) => {
  const { answer, isUpdating } = builder.totals
  return (
    <section
      aria-labelledby="quotation-totals"
      className="flex flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm"
    >
      <div className="flex items-center justify-between gap-3">
        <Heading id="quotation-totals" className="font-sans text-base font-semibold">
          Totals
        </Heading>
        <p aria-live="polite" className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {isUpdating && (
            <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin motion-reduce:animate-none" />
          )}
          {(isUpdating && 'Updating the totals') || 'From the server, as you edit'}
        </p>
      </div>
      {!answer && <NoTotals builder={builder} />}
      {answer && (
        <div
          key={`${answer.subtotal}-${answer.total}`}
          className="flex flex-col gap-4 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
        >
          <ul aria-label="Services" className="flex flex-col gap-2 text-sm">
            {answer.items.map((line, index) => (
              <li key={`${line.description}-${index}`} className="flex justify-between gap-3">
                <span className="min-w-0">{line.description}</span>
                <MoneyText amount={line.lineTotal} className="shrink-0" />
              </li>
            ))}
          </ul>
          <dl className="flex flex-col gap-2 border-t pt-3">
            <Amount term="Subtotal" amount={answer.subtotal} />
            <Amount term="Discount" amount={answer.discount} />
            <Amount term="Total" amount={answer.total} strong />
          </dl>
          {builder.canSeeCost && <CostAndMargin costTotal={answer.costTotal} margin={answer.margin} />}
        </div>
      )}
      {answer && builder.totals.failure && <NoTotals builder={builder} />}
      {children}
    </section>
  )
}

export default QuotationTotals
