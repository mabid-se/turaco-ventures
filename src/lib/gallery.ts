import type { ContentQuery } from '@/hooks/use-content-list'
import type { components, operations } from '@/lib/api/generated/schema'

// The gallery of photos and videos (spec M9-04): its filters, its request and its words.

export type MediaFile = components['schemas']['MediaFileDto']
export type MediaDetail = components['schemas']['MediaFileDetailDto']
export type MediaUse = components['schemas']['MediaUseDto']
export type MediaQuery = NonNullable<operations['listMedia']['parameters']['query']>

const STAFF_CHIPS = { type: ['photo', 'video'], used: ['true', 'false'], hidden: [] as readonly string[] } as const
const ADMIN_CHIPS = { ...STAFF_CHIPS, hidden: ['true'] } as const

/** The filters in the address; "Hidden" only for those who may hide files (AC-6). */
export type GalleryChips = Record<'type' | 'used' | 'hidden', readonly string[]>
export const galleryChips = (canHide: boolean): GalleryChips => (canHide ? ADMIN_CHIPS : STAFF_CHIPS)

/** Each filter takes one value, and the API names the search `search` (AC-2). */
export function toMediaQuery(query: ContentQuery): MediaQuery {
  const first = (key: string) => (query[key] as string[] | undefined)?.[0]
  const type = first('type') as MediaQuery['type']
  const used = first('used')
  return {
    page: Number(query.page),
    pageSize: Number(query.pageSize),
    ...(query.q && { search: String(query.q) }),
    ...(type && { type }),
    ...(used && { used: used === 'true' }),
    ...(first('hidden') && { hidden: true }),
  }
}

/** "Not used", "Used on 1 page", "Used on 2 pages" (AC-1). */
export function usedLine(count: number) {
  if (count === 0) return 'Not used'
  return `Used on ${count} ${count === 1 ? 'page' : 'pages'}`
}

/** A page that uses a file. The API writes a vehicle's page as `/admin/vehicles/…`; here it is under Transport. */
export const mediaPageLink = ({ kind, path }: Pick<MediaUse, 'kind' | 'path'>) =>
  kind === 'vehicle' ? path.replace('/admin/vehicles/', '/admin/transport/') : path
