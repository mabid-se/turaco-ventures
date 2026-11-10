import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import { Badge } from '@/app/_components/ui/badge'
import { REGION_LABELS, destinationDetailLink } from '@/lib/constants'
import type { schemas } from '@/types/schemas'
import Link from 'next/link'
import type { z } from 'zod'

export type DestinationTileDestination = z.infer<typeof schemas.PublicDestinationListItemDto>

type DestinationTileProps = {
  destination: DestinationTileDestination
  /** The first tile of the landing grid: bigger name and the best season badge. */
  isLarge?: boolean
}

/** A destination photo tile (spec M1-01 AC-8), from the m1-01 mockup. The list item decides the grid span. */
const DestinationTile = ({ destination, isLarge = false }: DestinationTileProps) => {
  const tripWord = destination.tripCount === 1 ? 'trip' : 'trips'

  return (
    <Link
      href={destinationDetailLink(destination.slug)}
      data-size={isLarge ? 'large' : 'default'}
      className="group relative flex size-full items-end overflow-hidden rounded-2xl bg-inverse text-inverse-foreground"
    >
      <RemotePhoto
        src={destination.coverImageUrl ?? null}
        alt={destination.name}
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="transition-transform duration-500 group-hover:scale-105"
      />
      <span className="absolute inset-0 bg-linear-to-t from-inverse/90 via-inverse/20 to-transparent" />
      <span className="relative p-3 group-data-[size=large]:p-5 sm:p-4 sm:group-data-[size=large]:p-7">
        {isLarge && destination.bestSeason && <Badge>{`Best ${destination.bestSeason}`}</Badge>}
        <span className="block font-heading text-lg leading-tight font-bold group-data-[size=large]:mt-3 group-data-[size=large]:text-h1 sm:text-xl sm:group-data-[size=large]:text-h1">
          {destination.name}
        </span>
        <span className="block text-xs font-semibold text-inverse-foreground/85 group-data-[size=large]:mt-1 group-data-[size=large]:text-sm">
          {`${REGION_LABELS[destination.region]} · ${destination.tripCount} ${tripWord}`}
        </span>
      </span>
    </Link>
  )
}

export default DestinationTile
