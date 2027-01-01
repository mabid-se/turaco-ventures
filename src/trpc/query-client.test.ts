import { MutationObserver, type MutationObserverOptions, QueryObserver } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { apiClient } from '@/lib/api/server-client'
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

describe('after a save (spec M9-05 AC-10)', () => {
  /** An open screen (it asks again when its data turns old) and one that was left, each with its own request counter. */
  async function openScreens() {
    const client = createQueryClient()
    const open = vi.fn(() => Promise.resolve('trip'))
    const left = vi.fn(() => Promise.resolve('list'))
    const stop = new QueryObserver(client, { queryKey: ['admin', 'trips', 'detail', 't-1'], queryFn: open }).subscribe(
      () => {},
    )
    await client.fetchQuery({ queryKey: ['admin', 'trips', 'list'], queryFn: left })
    await vi.waitFor(() => expect(client.isFetching()).toBe(0))
    const isOld = (...key: string[]) => client.getQueryState(['admin', 'trips', ...key])?.isInvalidated
    const run = (options: MutationObserverOptions<unknown, Error, string>, input = '') =>
      new MutationObserver(client, options).mutate(input).catch(() => undefined)
    return { client, open, left, stop, isOld, run }
  }
  const done = () => Promise.resolve('saved')

  it('the open screen asks again at once, the others only when opened', async () => {
    const { open, left, stop, isOld, run } = await openScreens()

    await run({ mutationFn: done })

    await vi.waitFor(() => expect(open).toHaveBeenCalledTimes(2))
    expect(left).toHaveBeenCalledTimes(1)
    expect(isOld('list')).toBe(true)
    stop()
  })

  it('a failed save refreshes nothing', async () => {
    const { open, stop, isOld, run } = await openScreens()

    await run({ mutationFn: () => Promise.reject(new Error('No')) })

    expect(open).toHaveBeenCalledTimes(1)
    expect(isOld('list')).toBe(false)
    stop()
  })

  it('a download refreshes nothing', async () => {
    const { open, stop, isOld, run } = await openScreens()

    await run({ mutationFn: done, meta: { savesNothing: true } })

    expect(open).toHaveBeenCalledTimes(1)
    expect(isOld('list')).toBe(false)
    stop()
  })

  it.each([
    ['its id', 't-1', ''],
    ['the id it was called with', true, 't-1'],
  ] as const)(
    'an archived item, named by %s, is not asked again while its page is open',
    async (_name, archived, input) => {
      const { open, stop, isOld, run } = await openScreens()

      await run({ mutationFn: done, meta: { archived } }, input)

      expect(open).toHaveBeenCalledTimes(1)
      // Old, so the page asks (and answers "not found") if someone opens it later.
      expect(isOld('detail', 't-1')).toBe(true)
      expect(isOld('list')).toBe(true)
      stop()
    },
  )

  it('a save that waits for a screen ends once that screen has its new data', async () => {
    const { client, open, stop } = await openScreens()
    let release = () => {}
    open.mockImplementationOnce(() => new Promise((resolve) => (release = () => resolve('new trip'))))
    const ended = vi.fn()

    const saving = new MutationObserver(client, { mutationFn: done, meta: { waitFor: ['admin', 'trips', 'detail'] } })
      .mutate()
      .then(ended)

    await vi.waitFor(() => expect(open).toHaveBeenCalledTimes(2))
    expect(ended).not.toHaveBeenCalled()
    release()
    await saving
    expect(client.getQueryData(['admin', 'trips', 'detail', 't-1'])).toBe('new trip')
    expect(open).toHaveBeenCalledTimes(2)
    stop()
  })
})
