import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { pageUrl } from './me'
import { PHOTO_HOST, STORAGE_URL } from './photos'

export type MediaFile = components['schemas']['MediaFileDto']
export type MediaDetail = components['schemas']['MediaFileDetailDto']
type PresignBody = components['schemas']['PresignMediaDto']
type SaveBody = components['schemas']['SaveMediaDto']
type Answer = (request: Request) => Response | Promise<Response>

export const mediaUrl = (name: string) => `${PHOTO_HOST}/gallery/2026/${name}`

/** A photo used on two pages, as in the mockup `m9-04`. */
export const galleryPhoto = (overrides: Partial<MediaFile> = {}): MediaFile => ({
  id: '11111111-1111-4111-8111-111111111111',
  url: mediaUrl('hunza.jpg'),
  type: 'photo',
  sizeBytes: 2_400_000,
  caption: 'Hunza Valley in autumn',
  uploadedAt: '2027-01-01T05:12:00.000Z',
  uploadedBy: { id: '5d1c9e7a-2b4f-4c3d-8e9f-0a1b2c3d4e50', name: 'Usman Tariq' },
  hidden: false,
  usedCount: 2,
  ...overrides,
})

/** A video without a caption that no page uses. */
export const galleryVideo = (overrides: Partial<MediaFile> = {}): MediaFile =>
  galleryPhoto({
    id: '22222222-2222-4222-8222-222222222222',
    url: mediaUrl('passu.mp4'),
    type: 'video',
    sizeBytes: 38_600_000,
    caption: null,
    uploadedBy: null,
    usedCount: 0,
    ...overrides,
  })

export const unusedPhoto = (overrides: Partial<MediaFile> = {}): MediaFile =>
  galleryPhoto({
    id: '33333333-3333-4333-8333-333333333333',
    url: mediaUrl('kumrat.jpg'),
    caption: 'River and pines in Kumrat',
    usedCount: 0,
    ...overrides,
  })

export const mediaDetail = (file: MediaFile, uses: MediaDetail['uses'] = []): MediaDetail => ({ ...file, uses })

const recorded = (method: 'get' | 'post' | 'patch' | 'delete', path: string, answer: Answer) => {
  const requests: Request[] = []
  const handler = http[method](pageUrl(path), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

/** `GET /api/v1/admin/media`: one page of files. */
export function mediaListHandler(files: MediaFile[] = [galleryPhoto(), galleryVideo()], total = files.length) {
  return recorded('get', '/api/v1/admin/media', (request) => {
    const page = Number(new URL(request.url).searchParams.get('page'))
    return HttpResponse.json({ data: files, meta: { page, pageSize: 20, total } })
  })
}
export const mediaListAnswer = (answer: Answer) => recorded('get', '/api/v1/admin/media', answer)

/** The query of each list request, without the page size. */
export const queriesOf = (requests: Request[]) =>
  requests.map((request) => {
    const query = new URL(request.url).searchParams
    query.delete('pageSize')
    return query.toString()
  })

export const mediaFileHandler = (answer: Answer) => recorded('get', '/api/v1/admin/media/:id', answer)
export const mediaCaptionHandler = (answer: Answer) => recorded('patch', '/api/v1/admin/media/:id', answer)
export const mediaHideHandler = (answer: Answer) => recorded('post', '/api/v1/admin/media/:id/hide', answer)
export const mediaShowHandler = (answer: Answer) => recorded('post', '/api/v1/admin/media/:id/show', answer)
export const mediaRemoveHandler = (answer: Answer = () => new HttpResponse(null, { status: 204 })) =>
  recorded('delete', '/api/v1/admin/media/:id', answer)

/** Steps 1 and 3 of an upload: the link, and saving the file in the gallery. Step 2 is `storageHandlers`. */
export function mediaUploadHandlers({ presign, save }: { presign?: Answer; save?: Answer } = {}) {
  const links: PresignBody[] = []
  const saves: SaveBody[] = []
  const handlers = [
    http.post(pageUrl('/api/v1/admin/media/upload'), async ({ request }) => {
      links.push((await request.clone().json()) as PresignBody)
      if (presign) return presign(request)
      const answer = { uploadUrl: STORAGE_URL, fileUrl: mediaUrl('new.jpg'), expiresAt: '2027-01-01T10:05:00.000Z' }
      return HttpResponse.json(answer, { status: 201 })
    }),
    http.post(pageUrl('/api/v1/admin/media'), async ({ request }) => {
      saves.push((await request.clone().json()) as SaveBody)
      if (save) return save(request)
      return HttpResponse.json(unusedPhoto({ caption: null }), { status: 201 })
    }),
  ]
  return { handlers, links, saves }
}
