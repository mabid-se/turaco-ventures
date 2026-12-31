import { TriangleAlert } from 'lucide-react'
import { type ReactNode, useId } from 'react'

import MoneyText from '@/app/_components/shared/MoneyText'
import { formatPKR } from '@/lib/format/formatPKR'
import type { CityFigures } from '@/lib/trip-costs'

/** The API's warnings (spec M9-01 AC-5); a version with warnings can be saved. */
export const CostWarnings = ({ warnings }: { warnings: readonly string[] }) =>
  warnings.map((warning) => (
    <p
      key={warning}
      className="flex items-start gap-2 rounded-xl border border-warning/60 bg-warning/15 px-3 py-2.5 text-sm"
    >
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {warning}
    </p>
  ))

const Figure = ({ term, children }: { term: string; children: ReactNode }) => (
  <div>
    <dt className="text-sm text-muted-foreground">{term}</dt>
    <dd className="mt-1">{children}</dd>
  </div>
)

const Missing = ({ children }: { children: string }) => (
  <span className="text-sm text-muted-foreground">{children}</span>
)

/** Profit or loss, in words and colour (AC-2). */
const Profit = ({ amount }: { amount: number | null }) => {
  if (amount === null) {
    return (
      <Figure term="Profit">
        <Missing>None yet</Missing>
      </Figure>
    )
  }
  const isLoss = amount < 0
  return (
    <Figure term={isLoss ? 'Loss' : 'Profit'}>
      <span data-loss={isLoss} className="font-semibold text-success data-[loss=true]:text-destructive">
        <MoneyText amount={amount} />
      </span>
    </Figure>
  )
}

type CityResultProps = {
  city: CityFigures
  headingLevel?: 'h3' | 'h4'
  /** Also the city's extra cost and its own total, beside the form (mockup `m9-01`). */
  showsExtra?: boolean
  className?: string
  children?: ReactNode
}

/** Cost, selling price and profit a person from one city (spec M9-01 AC-2), all from the API. */
const CityResult = ({ city, headingLevel: Heading = 'h3', showsExtra, className, children }: CityResultProps) => {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className={className}>
      <Heading id={id} className="font-sans font-semibold">{`From ${city.city}, a person`}</Heading>
      {showsExtra && city.extraCost > 0 && (
        <p className="mt-1 text-sm text-muted-foreground">
          {`${formatPKR(city.extraCost)} extra, ${formatPKR(city.totalCost)} in total`}
        </p>
      )}
      <dl className="mt-2 grid grid-cols-3 gap-3">
        <Figure term="Cost">
          <MoneyText amount={city.costPerPerson} className="font-semibold" />
        </Figure>
        <Figure term="Selling price">
          {city.sellingPrice === null && <Missing>No selling price yet</Missing>}
          {city.sellingPrice !== null && <MoneyText amount={city.sellingPrice} className="font-semibold" />}
        </Figure>
        <Profit amount={city.profitPerPerson} />
      </dl>
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}

export default CityResult
