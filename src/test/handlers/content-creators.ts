import { http, HttpResponse } from 'msw'

import { pageUrl } from './me'

type Answer = (request: Request) => Response | Promise<Response>

/** The people who added content (spec M3-10), as the API names them. */
export const HINA = { id: '3e4f5a6b-7c8d-4e9f-8a0b-1c2d3e4f5a6b', name: 'Hina Raza' }
export const BILAL = { id: '4f5a6b7c-8d9e-4f0a-9b1c-2d3e4f5a6b7c', name: 'Bilal Khan' }

export type ContentKind = 'destinations' | 'hotels' | 'vehicles' | 'trips'

/** `GET /admin/<kind>/creators`: Bilal and Hina, by name, as the API sorts them (API M3-11 AC-5). */
export const creatorsHandler = (
  kind: ContentKind,
  answer: Answer = () => HttpResponse.json({ data: [BILAL, HINA] }),
) => {
  const requests: Request[] = []
  const handler = http.get(pageUrl(`/api/v1/admin/${kind}/creators`), ({ request }) => {
    requests.push(request.clone())
    return answer(request)
  })
  return { handler, requests }
}

/** Every content list asks for its people, so each test has them unless it says otherwise. */
export const creatorsHandlers = (['destinations', 'hotels', 'vehicles', 'trips'] as const).map(
  (kind) => creatorsHandler(kind).handler,
)
