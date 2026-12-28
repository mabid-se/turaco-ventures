import { getResponse, http, type HttpHandler } from 'msw'

import { server } from '@/test/msw/server'

/**
 * Answers a save with its own handler, then lets `repeat` replace the item's `GET`, as the real API remembers what was
 * saved: the open page asks again after a save (spec M9-05).
 */
export function rememberSave<Saved>(
  save: { handler: HttpHandler },
  repeat: (saved: Saved) => { handler: HttpHandler },
) {
  server.use(
    http.all('*', async ({ request }) => {
      const response = await getResponse([save.handler], request)
      if (response?.ok) server.use(repeat((await response.clone().json()) as Saved).handler)
      return response
    }),
  )
}
