import { MutationObserver } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it } from 'vitest'

import { apiClient } from '@/lib/api/client'
import { apiRequest } from '@/lib/api/request'
import { shouldRetryQuery } from '@/lib/api/retry'
import { apiUrl } from '@/test/handlers/api-url'
import { server } from '@/test/msw/server'
import { startErrorReporting } from '@/test/sentry'
import { createQueryClient } from './query-client'

const getHealth = () => apiRequest(() => apiClient.GET('/api/v1/health'))
const answerHealth = (status: number) =>
  server.use(
    http.get(apiUrl('/api/v1/health'), () =>
      HttpResponse.json({ statusCode: status, message: 'No', errors: [] }, { status }),
    ),
  )

describe('createQueryClient', () => {
  let reporting: ReturnType<typeof startErrorReporting> | undefined

  afterEach(async () => {
    await reporting?.stop()
    reporting = undefined
  })

  it('uses the retry rule for queries and never retries mutations', () => {
    const defaults = createQueryClient().getDefaultOptions()

    expect(defaults.queries?.retry).toBe(shouldRetryQuery)
    expect(defaults.mutations?.retry).toBe(false)
  })

  it('reports a query that fails with a 5xx (spec M7-03 AC-3)', async () => {
    reporting = startErrorReporting()
    answerHealth(500)

    await createQueryClient()
      .fetchQuery({ queryKey: ['health'], queryFn: getHealth, retry: false })
      .catch(() => undefined)

    const [event] = await reporting.sentEvents()
    expect(event.tags).toMatchObject({ api_status: '500', api_route: 'GET /api/v1/health' })
  })

  it('reports a mutation that fails with a 5xx (spec M7-03 AC-3)', async () => {
    reporting = startErrorReporting()
    answerHealth(502)

    await new MutationObserver(createQueryClient(), { mutationFn: getHealth }).mutate().catch(() => undefined)

    const [event] = await reporting.sentEvents()
    expect(event.tags).toMatchObject({ api_status: '502' })
  })

  it('does not report a query the screen handles, such as a 404 (spec M7-03 AC-4)', async () => {
    reporting = startErrorReporting()
    answerHealth(404)

    await createQueryClient()
      .fetchQuery({ queryKey: ['health'], queryFn: getHealth, retry: false })
      .catch(() => undefined)

    expect(await reporting.sentEvents()).toEqual([])
  })
})
