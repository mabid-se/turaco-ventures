'use client'

import { ExternalLink, MapPin, X } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useState } from 'react'

import FieldFrame from '@/app/_components/shared/form/FieldFrame'
import { Button } from '@/app/_components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/app/_components/ui/dialog'
import { Input } from '@/app/_components/ui/input'
import { Skeleton } from '@/app/_components/ui/skeleton'
import { formatLocation, parseLocation, type Point } from '@/lib/destination-form'

const MapPicker = dynamic(() => import('@/app/admin/_components/MapPicker'), {
  ssr: false,
  loading: () => <Skeleton className="aspect-4/3 w-full rounded-xl sm:aspect-video" />,
})

type LocationFieldProps = { value: string; onChange: (value: string) => void; onBlur?: () => void; error?: string }

/** Where the map opens when nothing is set yet: over the northern valleys. */
const NORTH: Point = { latitude: 35.3, longitude: 74.3 }

const HINT =
  'Paste a link or coordinates, or pick the spot on the map. Either way the same point is saved for the map on the destination page.'

type MapDialogProps = { start: Point | null; onUse: (point: Point) => void; onClose: () => void }

const MapDialog = ({ start, onUse, onClose }: MapDialogProps) => {
  const [pin, setPin] = useState(start ?? NORTH)

  return (
    <DialogContent className="max-h-viewport-lg gap-0 overflow-y-auto p-0 sm:max-w-2xl">
      <div className="border-b px-5 py-4">
        <DialogTitle className="font-sans text-lg font-semibold">Pick the location</DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
          Drag the map or tap a spot to move it under the pin.
        </DialogDescription>
      </div>
      <div className="grid gap-4 p-5">
        <MapPicker start={start ?? NORTH} onMove={setPin} />
        <p className="text-sm" aria-live="polite">
          Pin at <strong className="font-semibold tabular-nums">{formatLocation(pin.latitude, pin.longitude)}</strong>
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t px-5 py-3">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="button" onClick={() => onUse(pin)}>
          <MapPin aria-hidden="true" />
          Use this spot
        </Button>
      </div>
    </DialogContent>
  )
}

/**
 * One location for the destination's map (spec M3-03 AC-8, M3-08 Q9 A): pasted coordinates or a map link, or a spot
 * picked on the map. A point it can read gets a "Check on Google Maps" link.
 */
const LocationField = ({ value, onChange, onBlur, error }: LocationFieldProps) => {
  const [picking, setPicking] = useState(false)
  const point = parseLocation(value)

  return (
    <div className="grid gap-2">
      <FieldFrame label="Location (optional)" description={HINT} error={error}>
        {(control) => (
          <div className="flex flex-wrap gap-2">
            <div className="relative min-w-0 flex-1 basis-64">
              <MapPin
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                {...control}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onBlur={onBlur}
                placeholder="Paste a Google Maps link, or type 34.9086, 73.6508"
                className="pl-10"
              />
            </div>
            <Button type="button" variant="outline" aria-haspopup="dialog" onClick={() => setPicking(true)}>
              <MapPin aria-hidden="true" />
              Pick on map
            </Button>
          </div>
        )}
      </FieldFrame>
      {point && (
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="link">
            <a
              href={`https://www.google.com/maps?q=${point.latitude},${point.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink aria-hidden="true" />
              Check on Google Maps
            </a>
          </Button>
          <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => onChange('')}>
            <X aria-hidden="true" />
            Clear
          </Button>
        </div>
      )}
      <Dialog open={picking} onOpenChange={setPicking}>
        {picking && (
          <MapDialog
            start={point}
            onClose={() => setPicking(false)}
            onUse={(pin) => {
              onChange(formatLocation(pin.latitude, pin.longitude))
              setPicking(false)
            }}
          />
        )}
      </Dialog>
    </div>
  )
}

export default LocationField
