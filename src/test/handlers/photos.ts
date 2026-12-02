import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { pageUrl } from './me'

type PresignBody = components['schemas']['PresignUploadDto']
type SavedImage = components['schemas']['AdminDestinationImageDto']
type ImagesBody = components['schemas']['ReplaceDestinationImagesDto']
type Answer = (request: Request) => Response | Promise<Response>

/** The dev bucket's public address (spec M3-01 Q5); photos on it pass `isAllowedImageUrl`. */
export const PHOTO_HOST = 'https://pub-6be738485f634509820c25513f8d5e60.r2.dev'

/** Where the signed upload link points: the storage account, not the API and not the public address. */
export const STORAGE_URL = 'https://account.r2.cloudflarestorage.com/turaco-images-dev/destination/2026/new.jpg'

export const fileUrl = (name = 'new.jpg') => `${PHOTO_HOST}/destination/2026/${name}`

/** The bucket allows uploads from the website (storage setup step 4), as real R2 does; jsdom checks it. */
const STORAGE_CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'PUT',
  'Access-Control-Allow-Headers': 'Content-Type',
}

/** Five saved photos of Naran, as in the mockup `m3-03`; the fifth has no caption. */
export const savedPhotos: SavedImage[] = [
  'Saif-ul-Malook Lake under Malika Parbat',
  'The Kunhar River below Naran town',
  'Lulusar Lake on the way to Babusar Top',
  'Jeep track to the lake',
  null,
].map((caption, index) => ({
  id: `0d1e2f3a-4b5c-4d6e-8f7a-8b9c0d1e2f3${index}`,
  url: fileUrl(`naran-${index + 1}.jpg`),
  caption,
  sortOrder: index,
}))

/** A JPEG of the given size, named as staff would pick it. */
export const photoFile = (name = 'kunhar-river.jpg', bytes = 2_000_000, type = 'image/jpeg') =>
  new File([new Uint8Array(bytes)], name, { type })

/** `POST /api/v1/admin/uploads/presign`: answers the upload link and records each body. */
export function presignHandler(answer?: Answer) {
  const bodies: PresignBody[] = []
  const handler = http.post(pageUrl('/api/v1/admin/uploads/presign'), async ({ request }) => {
    bodies.push((await request.clone().json()) as PresignBody)
    if (answer) return answer(request)
    return HttpResponse.json(
      { uploadUrl: STORAGE_URL, fileUrl: fileUrl(), expiresAt: '2026-12-03T10:05:00.000Z' },
      { status: 201 },
    )
  })
  return { handler, bodies }
}

/** The storage bucket: the CORS check and the `PUT` of the file, recording its type and size. */
export function storageHandlers(answer?: Answer) {
  const uploads: { contentType: string | null; bytes: number }[] = []
  const handlers = [
    http.options(STORAGE_URL, () => new HttpResponse(null, { status: 204, headers: STORAGE_CORS })),
    http.put(STORAGE_URL, async ({ request }) => {
      uploads.push({
        contentType: request.headers.get('content-type'),
        bytes: (await request.clone().arrayBuffer()).byteLength,
      })
      if (answer) return answer(request)
      return new HttpResponse(null, { status: 200, headers: STORAGE_CORS })
    }),
  ]
  return { handlers, uploads }
}

/** A storage failure, such as an expired link; the CORS headers let the browser read it. */
export const storageFailure = () => new HttpResponse(null, { status: 403, headers: STORAGE_CORS })

/** `PUT /api/v1/admin/{kind}/{id}/images`: answers the saved list in order and records each body. */
export function saveImagesHandler(path = 'destinations', answer?: Answer) {
  const bodies: ImagesBody[] = []
  const handler = http.put(pageUrl(`/api/v1/admin/${path}/:id/images`), async ({ request }) => {
    const body = (await request.clone().json()) as ImagesBody
    bodies.push(body)
    if (answer) return answer(request)
    const data = body.images.map((image, index) => ({
      id: image.id ?? `9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6${index}`,
      url: image.url,
      caption: image.caption ?? null,
      sortOrder: index,
    }))
    return HttpResponse.json({ data })
  })
  return { handler, bodies }
}
