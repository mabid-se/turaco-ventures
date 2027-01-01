'use client'

import SearchBox from '@/app/_components/shared/SearchBox'
import { Button } from '@/app/_components/ui/button'
import { useGalleryPhotos } from '@/hooks/use-gallery'
import type { MediaFile } from '@/lib/gallery'
import { ArrowLeft, CircleAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import type { PickerRequest } from './PickerHost'
import PickerPhotos from './PickerPhotos'

type GalleryPickerProps = { request: PickerRequest; titleId: string; onClose: () => void }

/** What the footer says and its button, for one photo or several. */
function footerWords({ single, room }: PickerRequest, count: number) {
  if (single) return { line: 'Choose one photo.', button: 'Use this photo' }
  if (count === 0) return { line: `None chosen. Room for ${room}.`, button: 'Add photos' }
  const button = `Add ${count} ${count === 1 ? 'photo' : 'photos'}`
  return { line: `${count} chosen. Room for ${room - count} more.`, button }
}

/**
 * "Choose from gallery" (spec M9-04 AC-9, mockup `m9-04`): searches the gallery's photos and hands over the picked ones,
 * in the order they were picked. What is picked stays picked while searching and paging.
 */
const GalleryPicker = ({ request, titleId, onClose }: GalleryPickerProps) => {
  const { place, backLabel, added, room, limit, single = false, onPick } = request
  const photos = useGalleryPhotos()
  const [picked, setPicked] = useState<MediaFile[]>([])
  const back = useRef<HTMLButtonElement>(null)
  useEffect(() => back.current?.focus(), [])

  const toggle = (file: MediaFile) => {
    if (single) return setPicked([file])
    const others = picked.filter(({ id }) => id !== file.id)
    setPicked(others.length < picked.length ? others : [...picked, file])
  }
  const use = () => {
    onPick(picked)
    onClose()
  }
  const words = footerWords(request, picked.length)

  return (
    <div className="flex min-h-0 flex-1 flex-col text-base transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <div className="flex items-center gap-2 border-b px-2 py-2 sm:px-3">
        <Button ref={back} type="button" variant="ghost" size="icon" aria-label={backLabel} onClick={onClose}>
          <ArrowLeft aria-hidden="true" />
        </Button>
        <div className="min-w-0">
          <h2 id={titleId} className="font-sans text-lg font-semibold">
            Choose from gallery
          </h2>
          <p className="truncate text-sm text-muted-foreground">{place}</p>
        </div>
      </div>
      <div className="border-b p-3 sm:px-5">
        <SearchBox
          label="Search the photos"
          placeholder="Caption or page name"
          value={photos.search}
          onSearch={photos.onSearch}
          className="sm:w-full"
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {room < 1 && (
          <p role="status" className="mx-4 mt-4 flex items-start gap-2 rounded-md border p-3 text-sm sm:mx-5">
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {`This list is full: ${limit} of ${limit} photos. Remove one first.`}
          </p>
        )}
        <PickerPhotos
          photos={photos}
          added={added}
          single={single}
          picked={picked}
          isFull={room < 1 || (!single && picked.length >= room)}
          onToggle={toggle}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4 sm:px-5">
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {words.line}
        </p>
        <div className="flex gap-2 max-sm:w-full">
          <Button type="button" variant="ghost" onClick={onClose} className="max-sm:flex-1">
            Cancel
          </Button>
          <Button type="button" disabled={picked.length === 0} onClick={use} className="max-sm:flex-1">
            {words.button}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default GalleryPicker
