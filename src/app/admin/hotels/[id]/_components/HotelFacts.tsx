import type { ReactNode } from 'react'

import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { GlanceFact, ReadyChecks } from '@/app/admin/_components/FormPage/AtAGlance'
import { Stars } from '@/app/admin/hotels/_components/HotelRows'
import { formatDate } from '@/lib/format/formatDate'
import { type HotelDetail, hotelReadyChecks, roomsAndPhotosLine, websitePrice } from '@/lib/hotels'

type FactsProps = { hotel: HotelDetail }

const vendorLine = (hotel: HotelDetail) => (hotel.vendor ? `${hotel.vendor.name} · ${hotel.vendor.code}` : 'None')

const StatusBadges = ({ hotel }: FactsProps) => (
  <span className="flex flex-wrap items-center gap-1.5">
    {hotel.isPublished && <Badge variant="success">Published</Badge>}
    {!hotel.isPublished && <Badge variant="outline">Draft</Badge>}
    {hotel.isPricePublic && <Badge variant="secondary">Price shown</Badge>}
    {!hotel.isPricePublic && <Badge variant="outline">Price hidden</Badge>}
  </span>
)

/**
 * At a glance (spec M3-04 AC-10, mockup `m3-04`): status, cover, the website price, destination and stars, vendor,
 * rooms and photos, when it changed, and what the website still needs.
 */
export const GlanceFacts = ({ hotel }: FactsProps) => (
  <>
    <dl className="grid gap-3 px-4 py-3">
      <GlanceFact term="Status">
        <StatusBadges hotel={hotel} />
      </GlanceFact>
      {hotel.images[0] && (
        <GlanceFact term="Cover photo">
          <span className="relative block aspect-video overflow-hidden rounded-lg">
            <RemotePhoto src={hotel.images[0].url} alt="" sizes="20rem" className="object-cover" />
          </span>
        </GlanceFact>
      )}
      <GlanceFact term="Shown on the website as">{websitePrice(hotel)}</GlanceFact>
      <GlanceFact term="Destination · stars">
        <span className="flex flex-wrap items-center gap-2">
          {hotel.destination.name} <Stars rating={hotel.starRating} />
        </span>
      </GlanceFact>
      <GlanceFact term="Vendor">{vendorLine(hotel)}</GlanceFact>
      <GlanceFact term="Rooms and rates">{roomsAndPhotosLine(hotel)}</GlanceFact>
      <GlanceFact term="Changed">{formatDate(hotel.updatedAt)}</GlanceFact>
    </dl>
    <ReadyChecks checks={hotelReadyChecks(hotel)} />
  </>
)

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div className="grid gap-1 sm:grid-cols-4 sm:gap-4">
    <dt className="text-sm text-muted-foreground">{term}</dt>
    <dd className="sm:col-span-3">{children}</dd>
  </div>
)

const Amenities = ({ amenities }: { amenities: string[] }) => {
  if (amenities.length === 0) return <span className="text-muted-foreground">None yet</span>
  return (
    <ul className="grid list-disc gap-1 pl-5">
      {amenities.map((amenity) => (
        <li key={amenity}>{amenity}</li>
      ))}
    </ul>
  )
}

/** The Details read view (mockup `m3-04`). */
export const DetailsView = ({ hotel }: FactsProps) => (
  <dl className="grid gap-4">
    <Fact term="Name">{hotel.name}</Fact>
    <Fact term="Destination">{hotel.destination.name}</Fact>
    <Fact term="Address">{hotel.address}</Fact>
    <Fact term="Star rating">
      <Stars rating={hotel.starRating} />
    </Fact>
    <Fact term="Amenities">
      <Amenities amenities={hotel.amenities} />
    </Fact>
    <Fact term="Vendor">{vendorLine(hotel)}</Fact>
    <Fact term="On the website">
      <StatusBadges hotel={hotel} />
    </Fact>
  </dl>
)

/** The Photos read view: each photo with its caption, the first marked Cover (spec M3-04 AC-5). */
export const PhotosView = ({ hotel }: FactsProps) => {
  if (hotel.images.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No photos yet. Add at least one: the cover shows on the hotel card.
      </p>
    )
  }
  return (
    <ul aria-label="Photos" className="-m-6 divide-y">
      {hotel.images.map((image, index) => (
        <li key={image.id} className="flex items-center gap-3 px-6 py-3">
          <span className="relative size-14 shrink-0 overflow-hidden rounded-lg">
            <RemotePhoto src={image.url} alt="" sizes="3.5rem" className="object-cover" />
          </span>
          <p className="min-w-0 flex-1 text-sm">{image.caption ?? 'No caption yet'}</p>
          {index === 0 && <Badge variant="inverse">Cover</Badge>}
        </li>
      ))}
    </ul>
  )
}
