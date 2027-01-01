'use client'

import PhotoList, { type PhotoListActions } from '@/app/_components/shared/PhotoList'
import GalleryButton from '@/app/admin/_components/GalleryPicker/GalleryButton'
import type { NewPhotos } from '@/hooks/use-photo-editor'
import type { PhotoKind } from '@/hooks/use-photo-uploads'
import { PHOTO_LIMIT } from '@/lib/photos'

type NewPhotosCardProps = { kind: PhotoKind; photos: NewPhotos }

/**
 * The Photos section of an Add page (spec M7-14 AC-1, AC-2): the photo editor's list before the item exists. The page
 * owns the list, so it can wait for the uploads and save the photos once the item is created.
 */
const NewPhotosCard = ({ kind, photos }: NewPhotosCardProps) => {
  const { uploads } = photos
  const room = PHOTO_LIMIT - photos.photos.length - uploads.uploads.length
  const actions: PhotoListActions = {
    pick: (files) => uploads.add(files, room),
    caption: photos.caption,
    cover: photos.cover,
    move: photos.move,
    remove: photos.remove,
    cancelUpload: uploads.cancel,
    retryUpload: uploads.retry,
    removeUpload: uploads.remove,
  }

  return (
    <section aria-labelledby="new-photos" className="rounded-2xl border bg-card text-card-foreground shadow-sm">
      <div className="border-b px-5 py-4 sm:px-6">
        <h2 id="new-photos" className="font-sans text-lg font-semibold">
          Photos
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">The first photo is the cover. You can change them later.</p>
      </div>
      <div className="grid gap-5 p-5 sm:p-6">
        <PhotoList
          itemName={`New ${kind}`}
          itemNoun={kind}
          photos={photos.photos}
          uploads={uploads.uploads}
          rejected={uploads.rejected}
          notSetUp={uploads.notSetUp}
          actions={actions}
          galleryButton={
            <GalleryButton
              place={`New ${kind}`}
              backLabel={`Back to the new ${kind}`}
              added={photos.photos.map((photo) => photo.url)}
              room={room}
              limit={PHOTO_LIMIT}
              onPick={(files) => files.forEach((file) => photos.append(file.url, file.caption ?? ''))}
            />
          }
        />
        {uploads.problem && <p className="text-sm text-destructive">{uploads.problem}</p>}
      </div>
    </section>
  )
}

export default NewPhotosCard
