'use client'

import { type ContentQuery, useContentList } from '@/hooks/use-content-list'
import { useSignInOn } from '@/hooks/use-vendors'
import { apiRequest, sessionApiClient } from '@/lib/api'
import { CONTENT_PAGE_SIZE, type ContentListState } from '@/lib/content-list'
import { type GalleryChips, type MediaQuery, toMediaQuery } from '@/lib/gallery'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

const MEDIA_KEY = ['admin', 'media'] as const

const fetchMedia = (query: MediaQuery) =>
  apiRequest(() => sessionApiClient.GET('/api/v1/admin/media', { params: { query } }))
const fetchPage = (query: ContentQuery) => fetchMedia(toMediaQuery(query))

/** `/admin/gallery` (spec M9-04 AC-1, AC-2): the search, filters and page live in the address. */
export const useGalleryList = (chips: GalleryChips, initial: ContentListState<GalleryChips>) =>
  useContentList({ queryKey: MEDIA_KEY, chips, initial, fetchPage, withTabs: false })

/** One file and the pages that use it (AC-4). */
export function useMediaFile(id: string) {
  const file = useQuery({
    queryKey: [...MEDIA_KEY, 'file', id],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/media/{id}', { params: { path: { id } } })),
  })
  useSignInOn([file.error])
  return file
}

/**
 * Changing one file (AC-5 to AC-8). Every save refreshes all admin data (spec M9-05); after a failure the gallery is
 * asked again too, because the file may be gone or in use by now.
 */
export function useMediaActions(id: string) {
  const client = useQueryClient()
  const params = { path: { id } }
  const onError = () => void client.invalidateQueries({ queryKey: MEDIA_KEY })

  const caption = useMutation({
    meta: { waitFor: [...MEDIA_KEY, 'file', id] },
    mutationFn: (text: string | null) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/media/{id}', { params, body: { caption: text } })),
    onError,
  })
  const hide = useMutation({
    meta: { waitFor: [...MEDIA_KEY, 'file', id] },
    mutationFn: (hidden: boolean) =>
      apiRequest(() =>
        hidden
          ? sessionApiClient.POST('/api/v1/admin/media/{id}/hide', { params })
          : sessionApiClient.POST('/api/v1/admin/media/{id}/show', { params }),
      ),
    onError,
  })
  const remove = useMutation({
    meta: { archived: id },
    mutationFn: () => apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/media/{id}', { params })),
    onError,
  })
  useSignInOn([caption.error, hide.error, remove.error])
  return { caption, hide, remove }
}

/** The photos "Choose from gallery" offers (AC-9): never videos, and the API leaves hidden files out. */
export function useGalleryPhotos() {
  const [asked, setAsked] = useState({ search: '', page: 1 })
  const query: MediaQuery = {
    page: asked.page,
    pageSize: CONTENT_PAGE_SIZE,
    ...(asked.search && { search: asked.search }),
    type: 'photo',
  }
  const list = useQuery({
    queryKey: [...MEDIA_KEY, 'photos', query],
    queryFn: () => fetchMedia(query),
    placeholderData: keepPreviousData,
  })
  useSignInOn([list.error])
  return {
    ...asked,
    list,
    onSearch: (search: string) => setAsked({ search, page: 1 }),
    onPage: (page: number) => setAsked({ ...asked, page }),
  }
}
