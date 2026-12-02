'use client'

import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import type { PhotoKind } from './use-photo-uploads'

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

/**
 * The photo list of an "Edit photos" editor (spec M3-01 AC-6 to AC-8): starts from the saved photos, keeps every change
 * in memory, and "Save photos" sends the whole list in order. `isChanged` compares what would be sent.
 */
export function usePhotoEditor(kind: PhotoKind, itemId: string, images: SavedImage[]) {
  const router = useRouter()
  const [initial] = useState(() => images.map(toDraft))
  const [photos, setPhotos] = useState(initial)
  const added = useRef(0)
  const save = useMutation({ mutationFn: () => SAVE[kind](itemId, photos.map(toInput)) })

  const signedOut = save.error instanceof ApiError && save.error.isUnauthorized
  useEffect(() => {
    if (signedOut) router.replace(withNext(LOGIN_PAGE_LINK, `${window.location.pathname}${window.location.search}`))
  }, [signedOut, router])

  const change = (key: string, update: (photo: DraftPhoto) => DraftPhoto) =>
    setPhotos((list) => list.map((photo) => (photo.key === key ? update(photo) : photo)))

  return {
    photos,
    isChanged: !sameList(photos, initial),
    save,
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
    append: (url: string) => {
      added.current += 1
      const key = `added-${added.current}`
      setPhotos((list) => [...list, { key, url, caption: '' }])
    },
  }
}
