'use client'

import PhotoViewer, { type ViewerPhoto } from '@/app/_components/shared/PhotoViewer'
import { PHOTO_LIMIT } from '@/lib/photos'
import { type ReactNode, useState } from 'react'

import PhotoPicker from './PhotoPicker'
import PhotoRow, { type ListPhoto, type PhotoRowActions } from './PhotoRow'
import UploadRow, { type ListUpload, type UploadRowActions } from './UploadRow'

export type PhotoListActions = PhotoRowActions & UploadRowActions & { pick: (files: File[]) => void }

export type PhotoListProps = {
  /** The item's name for the viewer, for example "Naran". */
  itemName: string
  /** The card the cover shows on: "destination", "hotel", "vehicle" or "trip". */
  itemNoun: string
  /** The photos in order; the first is the cover. */
  photos: ListPhoto[]
  uploads: ListUpload[]
  rejected: { name: string; reason: string }[]
  /** The API answered 503: the storage is not set up, so adding is off (spec M3-01 AC-5). */
  notSetUp?: boolean
  actions: PhotoListActions
  /** "Choose from gallery", beside "Choose photos" (spec M9-04 AC-9). */
  galleryButton?: ReactNode
}

/** "3 / 5 · caption · Cover" in the viewer; "No caption yet" when empty (spec M3-01 AC-10). */
const toViewerPhoto = ({ url, caption }: ListPhoto, index: number): ViewerPhoto => ({
  url,
  alt: caption.trim() || `Photo ${index + 1}`,
  caption: [caption.trim() || 'No caption yet', index === 0 && 'Cover'].filter(Boolean).join(' · '),
})

/**
 * The photo list of an "Edit photos" editor (spec M3-01, mockup m3-03): adding photos, the count, one row per photo and
 * per upload, and the photo viewer. Props in, JSX out: the editor owns the list and the uploads.
 */
const PhotoList = (props: PhotoListProps) => {
  const { itemName, itemNoun, photos, uploads, rejected, notSetUp = false, actions, galleryButton } = props
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const isEmpty = photos.length === 0 && uploads.length === 0

  return (
    <div className="grid gap-5">
      <PhotoPicker rejected={rejected} notSetUp={notSetUp} onPick={actions.pick} galleryButton={galleryButton} />
      {isEmpty && (
        <p className="rounded-md border border-dashed px-3.5 py-3 text-sm text-muted-foreground transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
          {`No photos yet. Add at least one: the cover shows on the ${itemNoun} card.`}
        </p>
      )}
      {!isEmpty && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold">{`${photos.length} of ${PHOTO_LIMIT} photos`}</p>
            <p className="text-sm text-muted-foreground">
              Tap a photo to see it large. Captions show in the photo viewer and are read aloud by screen readers.
            </p>
          </div>
          <ul aria-label="Photos, in order" className="grid gap-2">
            {photos.map((photo, index) => (
              <PhotoRow
                key={photo.key}
                photo={photo}
                index={index}
                total={photos.length}
                actions={actions}
                onOpen={() => setOpenIndex(index)}
              />
            ))}
            {uploads.map((upload) => (
              <UploadRow key={upload.key} upload={upload} actions={actions} />
            ))}
          </ul>
        </>
      )}
      <PhotoViewer
        label={`Photos of ${itemName}`}
        title={itemName}
        photos={photos.map(toViewerPhoto)}
        openIndex={openIndex}
        onClose={() => setOpenIndex(null)}
      />
    </div>
  )
}

export default PhotoList
