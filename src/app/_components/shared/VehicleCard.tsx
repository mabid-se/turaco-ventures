'use client'

import ItemPhotos from '@/app/_components/shared/ItemPhotos'
import MoneyText from '@/app/_components/shared/MoneyText'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import { vehicleTypeName } from '@/lib/constants'
import { plainText } from '@/lib/rich-text'
import type { schemas } from '@/types/schemas'
import { Car, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import type { z } from 'zod'

export type VehicleCardVehicle = z.infer<typeof schemas.PublicVehicleListItemDto>

type VehicleCardProps = {
  vehicle: VehicleCardVehicle
  /** "Get a quote": opens the quote dialog with this vehicle (spec M1-05 AC-6). */
  onQuote: () => void
  /** "Request booking" beside "Get a quote" (spec M5-05 AC-1); the page passes it, the card stays presentational. */
  bookingAction?: ReactNode
}

/**
 * The one vehicle card for every page that lists vehicles (spec M1-05 AC-4, mockup m1-07): the photo carousel with
 * the type badge, the name, description, "Up to 12 passengers", up to three features, the day rate and "Get a quote".
 */
const VehicleCard = ({ vehicle, onQuote, bookingAction }: VehicleCardProps) => (
  <article className="group/card relative flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
    <ItemPhotos
      name={vehicle.name}
      images={vehicle.images}
      badge={
        <>
          <Car className="size-3.5" aria-hidden="true" />
          {vehicleTypeName(vehicle.type)}
        </>
      }
    />
    <div className="flex flex-1 flex-col p-5">
      <h3 className="text-h3">{vehicle.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{plainText(vehicle.description)}</p>
      <p className="mt-3 flex items-center gap-2 text-sm font-semibold">
        <Users className="size-4 text-muted-foreground" aria-hidden="true" />
        {`Up to ${vehicle.capacity} passengers`}
      </p>
      {vehicle.features.length > 0 && (
        <ul aria-label="Facts" className="mt-4 flex flex-wrap gap-1.5">
          {vehicle.features.slice(0, 3).map((feature) => (
            <li key={feature}>
              <Badge variant="secondary">{feature}</Badge>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-t pt-4">
          <p>
            <span className="block text-xs text-muted-foreground">
              {vehicle.startingPrice === null ? 'Rates' : 'From, per day'}
            </span>
            <MoneyText amount={vehicle.startingPrice} className="font-heading text-2xl font-bold" />
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={onQuote} aria-label={`Get a quote for ${vehicle.name}`}>
              Get a quote
            </Button>
            {bookingAction}
          </div>
        </div>
      </div>
    </div>
  </article>
)

export default VehicleCard
