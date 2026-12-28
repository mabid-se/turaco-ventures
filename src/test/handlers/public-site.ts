import { http, HttpResponse } from 'msw'

import { pageUrl } from './me'

/** Answers the web's own "refresh the public website" call (spec M9-05 AC-9) and records each request. */
export function publicSiteHandler(
  answer: () => Response = () => HttpResponse.json({ result: { data: { json: { status: 'done' } } } }),
) {
  const requests: Request[] = []
  const handler = http.post(pageUrl('/api/trpc/publicSite.refresh'), ({ request }) => {
    requests.push(request)
    return answer()
  })
  return { handler, requests }
}
