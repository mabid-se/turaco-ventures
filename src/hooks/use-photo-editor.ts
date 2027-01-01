'use client'

import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { type QueryKey, useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { type PhotoKind, usePhotoUploads } from './use-photo-uploads'

/** A saved photo as the image-list routes answer it; the four kinds share the shape. */
export type SavedImage = components['schemas']['AdminDestinationImageDto']
type ImageInput = components['schemas']['ImageInputDto']

/** A photo in the editor: a saved one keeps its `id`, a new upload has only its address. */
export type DraftPhoto = { key: string; id?: string; url: string; caption: string }

const toDraft = ({ id, url, caption }: SavedImage): DraftPhoto => ({ key: id, id, url, caption: caption ?? '' })

/** What the API gets for a photo: trimmed captions, and no caption when empty (spec M3-01 AC-8). */
const toInput = ({ id, url, caption }: DraftPhoto): ImageInput => ({
  ...(id && { id }),
  url,
  caption: caption.trim() || null,
})

type SaveImages = (id: string, images: ImageInput[]) => Promise<{ data: SavedImage[] }>

/** One save for all four kinds (spec M3-01 Q1): the image-list routes take the same body. */
const SAVE: Record<PhotoKind, SaveImages> = {
  destination: (id, images) =>
    apiRequest(() =>
      sessionApiClient.PUT('/api/v1/admin/destinations/{id}/images', { params: { path: { id } }, body: { images } }),
    ),
  hotel: (id, images) =>
    apiRequest(() =>
      sessionApiClient.PUT('/api/v1/admin/hotels/{id}/images', { params: { path: { id } }, body: { images } }),
    ),
  vehicle: (id, images) =>
    apiRequest(() =>
      sessionApiClient.PUT('/api/v1/admin/vehicles/{id}/images', { params: { path: { id } }, body: { images } }),
    ),
  trip: (id, images) =>
    apiRequest(() =>
      sessionApiClient.PUT('/api/v1/admin/trips/{id}/images', { params: { path: { id } }, body: { images } }),
    ),
}

const sameList = (a: DraftPhoto[], b: DraftPhoto[]) => JSON.stringify(a.map(toInput)) === JSON.stringify(b.map(toInput))

/** The photo list in memory: caption, cover, move, remove and append; `photos` is what would be sent, in order. */
function usePhotoList(images: SavedImage[]) {
  const [initial] = useState(() => images.map(toDraft))
  const [photos, setPhotos] = useState(initial)
  const added = useRef(0)

  const change = (key: string, update: (photo: DraftPhoto) => DraftPhoto) =>
    setPhotos((list) => list.map((photo) => (photo.key === key ? update(photo) : photo)))

  return {
    photos,
    isChanged: !sameList(photos, initial),
    caption: (key: string, caption: string) => change(key, (photo) => ({ ...photo, caption })),
    cover: (key: string) =>
      setPhotos((list) => [...list.filter((photo) => photo.key === key), ...list.filter((photo) => photo.key !== key)]),
    move: (key: string, by: -1 | 1) =>
      setPhotos((list) => {
        const from = list.findIndex((photo) => photo.key === key)
        const to = from + by
        if (from < 0 || to < 0 || to >= list.length) return list
        const next = [...list]
        ;[next[from], next[to]] = [next[to]!, next[from]!]
        return next
      }),
    remove: (key: string) => setPhotos((list) => list.filter((photo) => photo.key !== key)),
    /** An upload starts without a caption; a gallery photo brings its own (spec M9-04 Q2 A). */
    append: (url: string, caption = '') => {
      added.current += 1
      const key = `added-${added.current}`
      setPhotos((list) => [...list, { key, url, caption }])
    },
  }
}

/**
 * The photo list of an "Edit photos" editor (spec M3-01 AC-6 to AC-8): starts from the saved photos, keeps every change
 * in memory, and "Save photos" sends the whole list in order. `isChanged` compares what would be sent.
 */
export function usePhotoEditor(kind: PhotoKind, itemId: string, images: SavedImage[]) {
  const router = useRouter()
  const list = usePhotoList(images)
  const save = useMutation({
    meta: { updatesWebsite: true },
    mutationFn: () => SAVE[kind](itemId, list.photos.map(toInput)),
  })

  const signedOut = save.error instanceof ApiError && save.error.isUnauthorized
  useEffect(() => {
    if (signedOut) router.replace(withNext(LOGIN_PAGE_LINK, `${window.location.pathname}${window.location.search}`))
  }, [signedOut, router])

  return { ...list, save }
}

/** A form the Add page sends: validation first, then the create call. */
type AddForm = { form: { trigger: () => Promise<boolean> }; submit: () => Promise<void> }

/**
 * The Photos section of an Add page (spec M7-14): the list and its uploads before the item exists. `send` checks the
 * details, waits for running uploads (AC-3), then creates the item; `saveTo` then saves the photos to the new id in one
 * call and puts them in the item's detail query. It answers the saved list ([] when there were none), or null when the save failed (AC-7).
 */
export function useNewPhotos(kind: PhotoKind, detailKey: (id: string) => QueryKey) {
  const client = useQueryClient()
  const list = usePhotoList([])
  const uploads = usePhotoUploads(kind, list.append)
  const [queued, setQueued] = useState<AddForm | null>(null)
  // A queued Add runs with the callbacks of an earlier render; the save must still send the photos as they are now.
  const latest = useRef(list.photos)
  const save = useMutation({
    meta: { updatesWebsite: true },
    mutationFn: (id: string) => SAVE[kind](id, latest.current.map(toInput)),
    // The new item's page opens next and shows the photos at once.
    onSuccess: ({ data }, id) =>
      client.setQueryData<{ images: SavedImage[] }>(detailKey(id), (old) => old && { ...old, images: data }),
  })
  useEffect(() => {
    latest.current = list.photos
  })

  // Once the last upload ends, the queued Add goes (spec M7-14 AC-3).
  useEffect(() => {
    if (!queued || uploads.isUploading) return
    queueMicrotask(() => {
      setQueued(null)
      void queued.submit()
    })
  }, [queued, uploads.isUploading])

  const send = async (add: AddForm) => {
    if (queued || save.isPending) return
    if (!uploads.isUploading || !(await add.form.trigger())) return add.submit()
    setQueued(add)
  }

  const saveTo = async (id: string): Promise<SavedImage[] | null> => {
    if (latest.current.length === 0) return []
    try {
      return (await save.mutateAsync(id)).data
    } catch {
      return null
    }
  }

  return {
    ...list,
    uploads,
    isWaiting: queued !== null,
    isSaving: save.isPending,
    hasChanges: list.isChanged || uploads.uploads.length > 0,
    send,
    saveTo,
  }
}

export type NewPhotos = ReturnType<typeof useNewPhotos>
