// @vitest-environment node
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { env } from '@/env'
import { apiUrl } from '@/test/handlers/api-url'
import { destinationList, destinationListHandler, destinationsErrorHandler } from '@/test/handlers/destinations'
import { tripList, tripListErrorHandler, tripListHandler } from '@/test/handlers/trips'
import { server } from '@/test/msw/server'

import sitemap, { revalidate } from './sitemap'

const absolute = (path: string) => new URL(path, env.NEXT_PUBLIC_SITE_URL).toString()

const FIXED_PAGES = [
  '/',
  '/about',
  '/contact',
  '/destinations',
  '/trips',
  '/hotels',
  '/transport',
  '/request-quote',
  '/privacy',
  '/terms',
].map(absolute)

let errorLog: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  errorLog = vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
})

const urls = async () => (await sitemap()).map((entry) => entry.url)

describe('sitemap.xml content (spec M1-07 AC-5)', () => {
  it('lists the ten fixed pages as absolute URLs', async () => {
    server.use(destinationListHandler, tripListHandler)

    expect((await urls()).slice(0, 10)).toEqual(FIXED_PAGES)
  })

  it('adds every published destination and trip once', async () => {
    const [first] = tripList
    server.use(
      destinationListHandler,
      http.get(apiUrl('/api/v1/public/trips'), () =>
        HttpResponse.json({ data: [...tripList, first], meta: { page: 1, pageSize: 50, total: tripList.length + 1 } }),
      ),
    )

    expect(await urls()).toEqual([
      ...FIXED_PAGES,
      ...destinationList.map((destination) => absolute(`/destinations/${destination.slug}`)),
      ...tripList.map((trip) => absolute(`/trips/${trip.slug}`)),
    ])
  })

  it('never lists /status and has no dates or priorities', async () => {
    server.use(destinationListHandler, tripListHandler)

    const entries = await sitemap()

    expect(entries.map((entry) => entry.url)).not.toContain(absolute('/status'))
    expect(entries.every((entry) => Object.keys(entry).join() === 'url')).toBe(true)
  })

  it('revalidates every five minutes', () => {
    expect(revalidate).toBe(300)
  })
})

describe('sitemap.xml when the API fails (spec M1-07 AC-6)', () => {
  it('keeps the fixed pages and the trips when destinations fail', async () => {
    server.use(destinationsErrorHandler, tripListHandler)

    expect(await urls()).toEqual([...FIXED_PAGES, ...tripList.map((trip) => absolute(`/trips/${trip.slug}`))])
  })

  it('keeps the fixed pages when both lists fail', async () => {
    server.use(destinationsErrorHandler, tripListErrorHandler)

    expect(await urls()).toEqual(FIXED_PAGES)
  })

  it('logs the failure without personal data', async () => {
    server.use(destinationsErrorHandler, tripListHandler)

    await sitemap()

    expect(errorLog).toHaveBeenCalledTimes(1)
    expect(errorLog).toHaveBeenCalledWith('[api] listPublicDestinations failed (status 503)')
  })
})
