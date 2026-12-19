import { http, HttpResponse } from 'msw'

import type { components } from '@/lib/api/generated/schema'
import { HINA } from './content-creators'
import { pageUrl } from './me'
import { page } from './staff'

type Answer = (request: Request) => Response | Promise<Response>
type DestinationDetail = components['schemas']['AdminDestinationDetailDto']
type DestinationRow = components['schemas']['AdminDestinationListItemDto']
type SeasonMonth = DestinationDetail['seasonMonths'][number]

const months = (spec: string): SeasonMonth[] =>
  spec.split('').map((letter) => ({ b: 'best', p: 'possible', c: 'closed' })[letter] as SeasonMonth)

/** Naran & Kaghan, as the mockup `m3-03` shows it (shortened). */
export const NARAN: DestinationDetail = {
  id: '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d',
  name: 'Naran & Kaghan',
  slug: 'naran-kaghan',
  region: 'khyber_pakhtunkhwa',
  summary: "Lakes, meadows and Babusar Top, a day's drive from Islamabad.",
  description: 'Naran and the Kaghan Valley follow the Kunhar River north.',
  seasonMonths: months('cccpbbbbbpcc'),
  bestSeason: 'May–Sep',
  travelTips: ['Carry cash', 'Start early'],
  latitude: 34.9086,
  longitude: 73.6508,
  isFeatured: true,
  isPublished: true,
  sortOrder: 1,
  images: [
    {
      id: 'i1',
      url: 'https://turacoventures.vercel.app/images/web/1.jpg',
      caption: 'Saif-ul-Malook Lake',
      sortOrder: 0,
    },
    { id: 'i2', url: 'https://turacoventures.vercel.app/images/web/2.jpg', caption: null, sortOrder: 1 },
  ],
  attractions: [
    {
      id: '1b2c3d4e-5f6a-4b7c-8d9e-0f1a2b3c4d5e',
      name: 'Saif-ul-Malook Lake',
      description: 'An alpine lake at 3,224 m.',
      imageUrl: null,
      sortOrder: 0,
    },
    {
      id: '2c3d4e5f-6a7b-4c8d-9e0f-1a2b3c4d5e6f',
      name: 'Babusar Top',
      description: 'The pass at 4,173 m.',
      imageUrl: null,
      sortOrder: 1,
    },
  ],
  archivedAt: null,
  createdBy: HINA,
  createdAt: '2026-11-15T09:30:00.000Z',
  updatedAt: '2026-11-28T09:30:00.000Z',
}

export const destinationRow = (detail: DestinationDetail, overrides: Partial<DestinationRow> = {}): DestinationRow => ({
  id: detail.id,
  name: detail.name,
  slug: detail.slug,
  region: detail.region,
  summary: detail.summary,
  isPublished: detail.isPublished,
  isFeatured: detail.isFeatured,
  sortOrder: detail.sortOrder,
  bestSeason: detail.bestSeason,
  coverImageUrl: null,
  archivedAt: detail.archivedAt,
  createdBy: detail.createdBy,
  updatedAt: detail.updatedAt,
  ...overrides,
})

/** The mockup's first rows, in sort order: Naran, Hunza, and the draft Kumrat. */
export const destinationRows: DestinationRow[] = [
  destinationRow(NARAN),
  destinationRow(NARAN, {
    id: 'b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e',
    name: 'Hunza Valley',
    slug: 'hunza-valley',
    region: 'gilgit_baltistan',
    sortOrder: 2,
    updatedAt: '2026-11-27T09:30:00.000Z',
  }),
  destinationRow(NARAN, {
    id: 'c1d2e3f4-a5b6-4c7d-8e9f-0a1b2c3d4e5f',
    name: 'Kumrat Valley',
    slug: 'kumrat-valley',
    isPublished: false,
    isFeatured: false,
    sortOrder: 7,
    updatedAt: '2026-11-30T09:30:00.000Z',
  }),
]

export const archivedDestinationRows: DestinationRow[] = [
  destinationRow(NARAN, {
    id: 'd1e2f3a4-b5c6-4d7e-8f9a-0b1c2d3e4f5a',
    name: 'Deosai Plains',
    slug: 'deosai-plains',
    region: 'gilgit_baltistan',
    isPublished: false,
    isFeatured: false,
    archivedAt: '2026-11-21T09:30:00.000Z',
  }),
]

function recorded(method: 'get' | 'post' | 'put' | 'patch' | 'delete', path: string, answer: Answer) {
  const requests: Request[] = []
  const handler = http[method](pageUrl(path), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

const isCount = (request: Request) => new URL(request.url).searchParams.get('pageSize') === '1'
const isArchived = (request: Request) => new URL(request.url).searchParams.get('archived') === 'true'

/** `GET /admin/destinations`: the tab counts get 8 active and 1 archived; the list the mockup rows (or the test's). */
export const destinationListHandler = (answer?: Answer) =>
  recorded('get', '/api/v1/admin/destinations', (request) => {
    if (isCount(request)) return HttpResponse.json(page([], { pageSize: 1, total: isArchived(request) ? 1 : 8 }))
    if (answer) return answer(request)
    if (isArchived(request)) return HttpResponse.json(page(archivedDestinationRows, { total: 1 }))
    return HttpResponse.json(page(destinationRows, { total: 8 }))
  })

export const destinationDetailHandler = (answer: Answer = () => HttpResponse.json(NARAN)) =>
  recorded('get', '/api/v1/admin/destinations/:id', answer)

export const createDestinationHandler = (
  answer: Answer = async (request) =>
    HttpResponse.json(
      { ...NARAN, ...((await request.json()) as object), id: 'new-destination-id', images: [], attractions: [] },
      { status: 201 },
    ),
) => recorded('post', '/api/v1/admin/destinations', answer)

export const updateDestinationHandler = (
  answer: Answer = async (request) => HttpResponse.json({ ...NARAN, ...((await request.json()) as object) }),
) => recorded('patch', '/api/v1/admin/destinations/:id', answer)

export const archiveDestinationHandler = (
  answer: Answer = () => HttpResponse.json({ ...NARAN, archivedAt: '2026-12-05T09:30:00.000Z' }),
) => recorded('delete', '/api/v1/admin/destinations/:id', answer)

/** `PUT …/attractions` answers the sent list, new rows given ids, in order. */
export const saveAttractionsHandler = (
  answer: Answer = async (request) => {
    const { attractions } = (await request.json()) as { attractions: Record<string, unknown>[] }
    const data = attractions.map((row, index) => ({
      imageUrl: null,
      ...row,
      id: row.id ?? `new-attraction-${index}`,
      sortOrder: index,
    }))
    return HttpResponse.json({ data })
  },
) => recorded('put', '/api/v1/admin/destinations/:id/attractions', answer)
