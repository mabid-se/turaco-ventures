'use client'

import 'leaflet/dist/leaflet.css'

import L from 'leaflet'
import { MapPin } from 'lucide-react'
import { useEffect, useRef } from 'react'

import type { Point } from '@/lib/destination-form'

export type MapPickerProps = { start: Point; onMove: (point: Point) => void }

const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

/**
 * A Leaflet map with free OpenStreetMap tiles (spec M3-03 AC-8, Q2 A, Q4 A). The pin stays in the middle: staff drag
 * the map, use the arrow keys, or tap a spot to bring it under the pin; each move reports the point under it.
 */
const MapPicker = ({ start, onMove }: MapPickerProps) => {
  const box = useRef<HTMLDivElement>(null)
  const moved = useRef(onMove)
  const { latitude, longitude } = start

  useEffect(() => {
    moved.current = onMove
  })

  useEffect(() => {
    if (!box.current) return
    const map = L.map(box.current, { center: [latitude, longitude], zoom: 11 })
    map.attributionControl.setPrefix(false)
    L.tileLayer(TILES, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(map)
    map.on('moveend', () => {
      const center = map.getCenter()
      moved.current({ latitude: center.lat, longitude: center.lng })
    })
    map.on('click', (event) => map.panTo(event.latlng))
    // The dialog grows in with a short animation; measure again once it has its size.
    const settle = window.setTimeout(() => map.invalidateSize(), 300)
    return () => {
      window.clearTimeout(settle)
      map.remove()
    }
  }, [latitude, longitude])

  return (
    <div className="relative isolate aspect-4/3 overflow-hidden rounded-xl border bg-muted sm:aspect-video">
      <div ref={box} role="region" aria-label="Map" className="size-full" />
      <MapPin
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 z-500 size-10 -translate-x-1/2 -translate-y-full fill-background text-primary drop-shadow-md"
      />
    </div>
  )
}

export default MapPicker
