import { http, HttpResponse } from 'msw'

import { pageUrl } from './me'

type AuthAnswer = (body: Record<string, unknown>) => Response | Promise<Response>

/**
 * Answers one Better Auth POST route on the page's own origin (`/api/auth/<route>`, spec M2-00 rewrites) and records
 * each JSON body, so tests can check what the page sent.
 */
export function authHandler(route: string, answer: AuthAnswer = () => HttpResponse.json({ status: true })) {
  const bodies: Record<string, unknown>[] = []
  const handler = http.post(pageUrl(`/api/auth/${route}`), async ({ request }) => {
    const text = await request.text()
    const body = text ? (JSON.parse(text) as Record<string, unknown>) : {}
    bodies.push(body)
    return answer(body)
  })
  return { handler, bodies }
}

/** A Better Auth error answer: `{ message, code }` with its status. */
export const authError = (status: number, code?: string, message?: string) =>
  HttpResponse.json({ ...(code && { code }), ...(message && { message }) }, { status })

/** The rewrite's answer when the API is down or asleep: a bare 500 with no error body. */
export const bareServerError = () => new HttpResponse('<html>500</html>', { status: 500 })

/** Better Auth's `GET /api/auth/get-session` on the page's origin: `null` when signed out (spec M2-01 AC-9). */
export function sessionHandler(signedIn = false) {
  const requests: Request[] = []
  const handler = http.get(pageUrl('/api/auth/get-session'), ({ request }) => {
    requests.push(request)
    return HttpResponse.json(signedIn ? { session: { id: 's1', userId: 'u1' }, user: { id: 'u1' } } : null)
  })
  return { handler, requests }
}
