import { Check, Circle } from 'lucide-react'

import MarkdownText from '@/app/_components/shared/MarkdownText'
import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { GlanceFact } from '@/app/admin/_components/FormPage/AtAGlance'
import { REGION_NAMES } from '@/lib/constants'
import { formatLocation } from '@/lib/destination-form'
import { attractionsLine, type DestinationDetail, readyChecks } from '@/lib/destinations'

type FactsProps = { destination: DestinationDetail }

const countsLine = ({ images, attractions, travelTips }: DestinationDetail) =>
  [
    `${images.length} ${images.length === 1 ? 'photo' : 'photos'}`,
    attractionsLine(attractions.length),
    `${travelTips.length} ${travelTips.length === 1 ? 'tip' : 'tips'}`,
  ].join(' · ')

const pointOf = ({ latitude, longitude }: DestinationDetail) =>
  latitude != null && longitude != null ? formatLocation(latitude, longitude) : 'Not set'

/** "Ready for the website": what the destination page still needs (spec M3-03 AC-11). */
const ReadyChecks = ({ destination }: FactsProps) => (
  <div className="grid gap-2 border-t px-4 py-3">
    <h3 id="ready-checks" className="text-sm font-semibold">
      Ready for the website
    </h3>
    <ul aria-labelledby="ready-checks" className="grid gap-1.5">
      {readyChecks(destination).map((check) => (
        <li key={check.label} data-done={check.done} className="group/check flex items-start gap-2 text-sm">
          <Check
            aria-hidden="true"
            className="mt-0.5 hidden size-4 shrink-0 text-success group-data-[done=true]/check:block"
          />
          <Circle
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-muted-foreground group-data-[done=true]/check:hidden"
          />
          {check.label}
          <span className="sr-only">: {check.done ? 'done' : 'not yet'}</span>
        </li>
      ))}
    </ul>
  </div>
)

/** At a glance (spec M3-03 AC-11, mockup `m3-03`): status, cover, region, web address, season, counts and location. */
export const GlanceFacts = ({ destination }: FactsProps) => (
  <>
    <dl className="grid gap-3 px-4 py-3">
      <GlanceFact term="Status">
        <span className="flex flex-wrap items-center gap-1.5">
          {destination.isPublished && <Badge variant="success">Published</Badge>}
          {!destination.isPublished && <Badge variant="outline">Draft</Badge>}
          {destination.isFeatured && <Badge variant="info">Featured</Badge>}
          <span className="text-sm text-muted-foreground">Order {destination.sortOrder}</span>
        </span>
      </GlanceFact>
      {destination.images[0] && (
        <GlanceFact term="Cover photo">
          <span className="relative block aspect-video overflow-hidden rounded-lg">
            <RemotePhoto src={destination.images[0].url} alt="" sizes="20rem" className="object-cover" />
          </span>
        </GlanceFact>
      )}
      <GlanceFact term="Region">{REGION_NAMES[destination.region]}</GlanceFact>
      <GlanceFact term="Web address">/destinations/{destination.slug}</GlanceFact>
      <GlanceFact term="Best season">{destination.bestSeason ?? 'Not set'}</GlanceFact>
      <GlanceFact term="Photos · attractions · tips">{countsLine(destination)}</GlanceFact>
      <GlanceFact term="Map location">
        <span className="tabular-nums">{pointOf(destination)}</span>
      </GlanceFact>
    </dl>
    <ReadyChecks destination={destination} />
  </>
)

/** The Details read view: the summary and the description as the website shows it. */
export const DetailsView = ({ destination }: FactsProps) => (
  <div className="grid gap-4">
    <p className="text-lg">{destination.summary}</p>
    <MarkdownText text={destination.description} className="text-muted-foreground" />
    {destination.travelTips.length > 0 && (
      <ul aria-label="Travel tips" className="grid list-disc gap-1 pl-6 text-sm">
        {destination.travelTips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    )}
  </div>
)

/** The Photos read view: each photo with its caption, the first marked Cover (spec M3-03 AC-9). */
export const PhotosView = ({ destination }: FactsProps) => {
  if (destination.images.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No photos yet. Add at least one: the cover shows on the destination card.
      </p>
    )
  }
  return (
    <ul aria-label="Photos" className="-m-6 divide-y">
      {destination.images.map((image, index) => (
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
