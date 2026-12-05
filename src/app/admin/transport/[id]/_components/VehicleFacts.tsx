import type { ReactNode } from 'react'

import MarkdownText from '@/app/_components/shared/MarkdownText'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { GlanceFact, ReadyChecks } from '@/app/admin/_components/FormPage/AtAGlance'
import { formatDate } from '@/lib/format/formatDate'
import {
  ratesAndPhotosLine,
  typeAndSeats,
  type VehicleDetail,
  vehicleReadyChecks,
  vehicleWebsitePrice,
} from '@/lib/vehicles'

type FactsProps = { vehicle: VehicleDetail }

const vendorLine = (vehicle: VehicleDetail) =>
  vehicle.vendor ? `${vehicle.vendor.name} · ${vehicle.vendor.code}` : 'None'

const StatusBadges = ({ vehicle }: FactsProps) => (
  <span className="flex flex-wrap items-center gap-1.5">
    {vehicle.isPublished && <Badge variant="success">Published</Badge>}
    {!vehicle.isPublished && <Badge variant="outline">Draft</Badge>}
    {vehicle.isPricePublic && <Badge variant="secondary">Price shown</Badge>}
    {!vehicle.isPricePublic && <Badge variant="outline">Price hidden</Badge>}
  </span>
)

/**
 * At a glance (spec M3-05 AC-8, mockup `m3-05`): status, cover, the website price, type and seats, vendor, rates and
 * photos, when it changed, and what the website still needs.
 */
export const GlanceFacts = ({ vehicle }: FactsProps) => (
  <>
    <dl className="grid gap-3 px-4 py-3">
      <GlanceFact term="Status">
        <StatusBadges vehicle={vehicle} />
      </GlanceFact>
      {vehicle.images[0] && (
        <GlanceFact term="Cover photo">
          <span className="relative block aspect-video overflow-hidden rounded-lg">
            <RemotePhoto src={vehicle.images[0].url} alt="" sizes="20rem" className="object-cover" />
          </span>
        </GlanceFact>
      )}
      <GlanceFact term="Shown on the website as">{vehicleWebsitePrice(vehicle)}</GlanceFact>
      <GlanceFact term="Type and seats">{typeAndSeats(vehicle)}</GlanceFact>
      <GlanceFact term="Vendor">{vendorLine(vehicle)}</GlanceFact>
      <GlanceFact term="Rates and photos">{ratesAndPhotosLine(vehicle)}</GlanceFact>
      <GlanceFact term="Changed">{formatDate(vehicle.updatedAt)}</GlanceFact>
    </dl>
    <ReadyChecks checks={vehicleReadyChecks(vehicle)} />
  </>
)

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div className="grid gap-1 sm:grid-cols-4 sm:gap-4">
    <dt className="text-sm text-muted-foreground">{term}</dt>
    <dd className="sm:col-span-3">{children}</dd>
  </div>
)

const Features = ({ features }: { features: string[] }) => {
  if (features.length === 0) return <span className="text-muted-foreground">None yet</span>
  return (
    <ul className="grid list-disc gap-1 pl-5">
      {features.map((feature) => (
        <li key={feature}>{feature}</li>
      ))}
    </ul>
  )
}

/** The Details read view (mockup `m3-05`). */
export const DetailsView = ({ vehicle }: FactsProps) => (
  <dl className="grid gap-4">
    <Fact term="Name">{vehicle.name}</Fact>
    <Fact term="Type and seats">{typeAndSeats(vehicle)}</Fact>
    <Fact term="Description">
      <MarkdownText text={vehicle.description} />
    </Fact>
    <Fact term="Features">
      <Features features={vehicle.features} />
    </Fact>
    <Fact term="Vendor">{vendorLine(vehicle)}</Fact>
    <Fact term="On the website">
      <StatusBadges vehicle={vehicle} />
    </Fact>
  </dl>
)

/** The Photos read view: each photo with its caption, the first marked Cover (spec M3-05 AC-5). */
export const PhotosView = ({ vehicle }: FactsProps) => {
  if (vehicle.images.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No photos yet. Add at least one: the cover shows on the vehicle card.
      </p>
    )
  }
  return (
    <ul aria-label="Photos" className="-m-6 divide-y">
      {vehicle.images.map((image, index) => (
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
