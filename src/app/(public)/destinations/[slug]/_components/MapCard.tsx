import { Button } from '@/app/_components/ui/button'
import { googleMapsLink } from '@/lib/constants'
import { formatCoordinates } from '@/lib/utils'
import { ExternalLink, MapPin } from 'lucide-react'

type MapCardProps = { name: string; latitude?: number | null; longitude?: number | null }

/**
 * The map placeholder (spec M1-03 AC-7, mockup m1-03): no tiles or embeds in M1, only the place, its coordinates and
 * "Open in Google Maps". Hidden unless both coordinates are set; the mockup's district line is dropped (M0-16).
 */
const MapCard = ({ name, latitude, longitude }: MapCardProps) => {
  if (latitude === null || latitude === undefined || longitude === null || longitude === undefined) return null

  return (
    <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
      <div className="grid aspect-16/10 place-items-center bg-inverse bg-topo px-4 text-center text-inverse-foreground">
        <span className="grid justify-items-center gap-2">
          <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-md">
            <MapPin className="size-6" aria-hidden="true" />
          </span>
          <span className="font-semibold">{name}</span>
          <span className="text-xs text-inverse-muted tabular-nums">{formatCoordinates(latitude, longitude)}</span>
        </span>
      </div>
      <div className="flex justify-end p-4">
        <Button asChild variant="outline">
          <a
            href={googleMapsLink(latitude, longitude)}
            target="_blank"
            rel="noopener"
            aria-label="Open in Google Maps (opens in a new tab)"
          >
            Open in Google Maps <ExternalLink aria-hidden="true" />
          </a>
        </Button>
      </div>
    </div>
  )
}

export default MapCard
