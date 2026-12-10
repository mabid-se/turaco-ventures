'use client'

import ItemPhotos from '@/app/_components/shared/ItemPhotos'
import MoneyText from '@/app/_components/shared/MoneyText'
import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import type { schemas } from '@/types/schemas'
import { MapPin } from 'lucide-react'
import type { ReactNode } from 'react'
import type { z } from 'zod'

export type HotelCardHotel = z.infer<typeof schemas.PublicHotelListItemDto>

type HotelCardProps = {
  hotel: HotelCardHotel
  /** "Get a quote": opens the quote dialog with this hotel (spec M1-05 AC-6). */
  onQuote: () => void
  /** "Request booking" beside "Get a quote" (spec M5-05 AC-1); the page passes it, the card stays presentational. */
  bookingAction?: ReactNode
}

/**
 * The one hotel card for every page that lists hotels (spec M1-03 AC-9, M1 milestone): the photo carousel with the
 * destination badge, the name, address, up to three amenities, the price per night and "Get a quote".
 */
const HotelCard = ({ hotel, onQuote, bookingAction }: HotelCardProps) => (
  <article className="group/card relative flex h-full flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
    <ItemPhotos
      name={hotel.name}
      images={hotel.images}
      badge={
        <>
          <MapPin className="size-3.5" aria-hidden="true" />
          {hotel.destination.name}
        </>
      }
    />
    <div className="flex flex-1 flex-col p-5">
      <h3 className="text-h3">{hotel.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{hotel.address}</p>
      {hotel.amenities.length > 0 && (
        <ul aria-label="Facts" className="mt-4 flex flex-wrap gap-1.5">
          {hotel.amenities.slice(0, 3).map((amenity) => (
            <li key={amenity}>
              <Badge variant="secondary">{amenity}</Badge>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-t pt-4">
          <p>
            <span className="block text-xs text-muted-foreground">
              {hotel.startingPrice === null ? 'Rates' : 'From, per night'}
            </span>
            <MoneyText amount={hotel.startingPrice} className="font-heading text-2xl font-bold" />
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={onQuote} aria-label={`Get a quote for ${hotel.name}`}>
              Get a quote
            </Button>
            {bookingAction}
          </div>
        </div>
      </div>
    </div>
  </article>
)

export default HotelCard
