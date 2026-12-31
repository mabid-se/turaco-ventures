'use client'

import { useId, useState } from 'react'
import { toast } from 'sonner'

import ConfirmDialog from '@/app/_components/shared/ConfirmDialog'
import MoneyText from '@/app/_components/shared/MoneyText'
import { Button } from '@/app/_components/ui/button'
import { useUseTripCostPrice } from '@/hooks/use-trip-costs'
import { vendorFailureOf } from '@/hooks/use-vendors'
import { formatPKR } from '@/lib/format/formatPKR'
import type { CityFigures, TripCost } from '@/lib/trip-costs'

type UsePriceProps = {
  /** The saved version, from the latest answer; none while a new version is typed. */
  version?: TripCost
  /** The city in the latest answer: saving the cities gives them new ids. */
  city: CityFigures
  tripPrice: number
  isChanged?: boolean
  onUsed?: () => void
}

const PriceBox = ({ term, amount }: { term: string; amount: number }) => (
  <div className="rounded-xl bg-muted p-4">
    <dt className="text-sm text-muted-foreground">{term}</dt>
    <dd className="mt-1 font-heading text-h3">
      <MoneyText amount={amount} />
    </dd>
  </div>
)

type QuestionProps = {
  version: TripCost
  city: CityFigures & { id: string }
  price: number
  tripPrice: number
  onClose: () => void
  onUsed?: () => void
}

/** "Change the trip price?" with the old and the new price (AC-7). */
const PriceQuestion = ({ version, city, price, tripPrice, onClose, onUsed }: QuestionProps) => {
  const change = useUseTripCostPrice(version.tripId)
  const confirm = () =>
    change.mutate(
      { id: version.id, cityId: city.id },
      {
        onSuccess: ({ tripPrice: newPrice }) => {
          toast.success('Trip price changed', {
            description: `It is now ${formatPKR(newPrice)}. The website shows it too.`,
          })
          onClose()
          onUsed?.()
        },
      },
    )

  return (
    <ConfirmDialog
      open
      onOpenChange={onClose}
      title="Change the trip price?"
      description={`From "${version.name}", ${city.city}.`}
      cancelLabel={`Keep ${formatPKR(tripPrice)}`}
      confirmLabel={`Change to ${formatPKR(price)}`}
      pendingLabel="Changing"
      isPending={change.isPending}
      error={vendorFailureOf(change.error) ?? undefined}
      onConfirm={confirm}
    >
      <dl className="grid grid-cols-2 gap-3">
        <PriceBox term="Price now" amount={tripPrice} />
        <PriceBox term="New price" amount={price} />
      </dl>
      <p className="mt-4 text-muted-foreground">
        The website shows the new price to everyone, whichever city they leave from. Saved quotations and departures
        with their own price keep theirs.
      </p>
    </ConfirmDialog>
  )
}

/**
 * "Use this price" (spec M9-01 AC-7, AC-8): asks first, then the city's selling price becomes the trip's price. Off,
 * with the reason, for unsaved changes or a city without a selling price.
 */
const UsePrice = ({ version, city, tripPrice, isChanged = false, onUsed }: UsePriceProps) => {
  const [isAsking, setIsAsking] = useState(false)
  const reasonId = useId()
  const { id, sellingPrice } = city
  const isUnsaved = isChanged || !version || !id
  const reason = (isUnsaved && 'Save your changes first.') || (sellingPrice === null && 'Type a selling price first.')
  const price = sellingPrice === null ? '' : `, ${formatPKR(sellingPrice)}`

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="w-full"
        disabled={Boolean(reason)}
        aria-haspopup="dialog"
        aria-label={`Use this price, ${city.city}${price}`}
        aria-describedby={reason ? reasonId : undefined}
        onClick={() => setIsAsking(true)}
      >
        Use this price
      </Button>
      {reason && (
        <p id={reasonId} className="mt-2 text-center text-sm text-muted-foreground">
          {reason}
        </p>
      )}
      {isAsking && version && id && sellingPrice !== null && (
        <PriceQuestion
          version={version}
          city={{ ...city, id }}
          price={sellingPrice}
          tripPrice={tripPrice}
          onClose={() => setIsAsking(false)}
          onUsed={onUsed}
        />
      )}
    </>
  )
}

export default UsePrice
