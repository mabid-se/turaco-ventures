import { readFileSync } from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { server } from '@/test/msw/server'

/**
 * public/sw.js, the staff app's service worker (spec M6-07 AC-3), run in a small stand-in for the browser's worker:
 * its event listeners and a Cache Storage kept in memory. The network goes through MSW.
 */
const WORKER = readFileSync(path.join(process.cwd(), 'public', 'sw.js'), 'utf8')
const ORIGIN = 'http://localhost:3000'

const keyOf = (request: Request | string) => (typeof request === 'string' ? request : request.url)

class MemoryCache {
  entries = new Map<string, Response>()
  async match(request: Request | string) {
    return this.entries.get(keyOf(request))?.clone()
  }
  async put(request: Request | string, response: Response) {
    this.entries.set(keyOf(request), response)
  }
  async keys() {
    return [...this.entries.keys()].map((url) => new Request(url))
  }
  async delete(request: Request | string) {
    return this.entries.delete(keyOf(request))
  }
}

class MemoryCaches {
  stores = new Map<string, MemoryCache>()
  async open(name: string) {
    if (!this.stores.has(name)) this.stores.set(name, new MemoryCache())
    return this.stores.get(name)!
  }
  async keys() {
    return [...this.stores.keys()]
  }
  async delete(name: string) {
    return this.stores.delete(name)
  }
}

type Listener = (event: object) => void

function startWorker() {
  const listeners: Record<string, Listener> = {}
  const caches = new MemoryCaches()
  const self = {
    location: new URL(`${ORIGIN}/sw.js`),
    addEventListener: (type: string, listener: Listener) => (listeners[type] = listener),
    skipWaiting: vi.fn(async () => {}),
    clients: { claim: vi.fn(async () => {}) },
  }
  vm.runInNewContext(WORKER, { self, caches, fetch: (request: Request) => fetch(request), URL, Promise })

  /** The page asks for a file; undefined when the worker leaves it to the browser. */
  const request = (url: string, init?: RequestInit) => {
    let answer: Promise<Response> | undefined
    listeners.fetch({ request: new Request(url, init), respondWith: (value: Promise<Response>) => (answer = value) })
    return answer
  }
  const lifecycle = async (type: 'install' | 'activate') => {
    const waits: Promise<unknown>[] = []
    listeners[type]({ waitUntil: (value: Promise<unknown>) => waits.push(value) })
    await Promise.all(waits)
  }
  const kept = async () => [...(await caches.open((await caches.keys())[0]!)).entries.keys()]
  return { self, caches, request, lifecycle, kept }
}

/** Serves every static file from the network and counts the trips. */
function staticFiles(status = 200) {
  const hits: string[] = []
  server.use(
    http.get(`${ORIGIN}/_next/static/*`, ({ request }) => {
      hits.push(request.url)
      return new HttpResponse('file', { status })
    }),
  )
  return hits
}

describe('the service worker (spec M6-07 AC-3)', () => {
  it('keeps a static file and answers from it the next time', async () => {
    const hits = staticFiles()
    const worker = startWorker()
    const file = `${ORIGIN}/_next/static/chunks/app.js`

    expect(await (await worker.request(file))!.text()).toBe('file')
    expect(await (await worker.request(file))!.text()).toBe('file')

    expect(hits).toEqual([file])
    expect(await worker.kept()).toEqual([file])
  })

  it.each([
    ['a staff page', `${ORIGIN}/admin/trip-runs`],
    ['an API answer', `${ORIGIN}/api/v1/admin/trip-runs`],
    ['the session', `${ORIGIN}/api/auth/get-session`],
    ['a file from another site', 'https://cdn.example.com/_next/static/chunks/app.js'],
  ])('leaves %s to the network', (_, url) => {
    expect(startWorker().request(url)).toBeUndefined()
  })

  it('never keeps a request that sends data', () => {
    expect(startWorker().request(`${ORIGIN}/_next/static/chunks/app.js`, { method: 'POST' })).toBeUndefined()
  })

  it('does not keep a file the server failed to send', async () => {
    const hits = staticFiles(503)
    const worker = startWorker()
    const file = `${ORIGIN}/_next/static/chunks/app.js`

    await worker.request(file)
    await worker.request(file)

    expect(hits).toHaveLength(2)
  })

  it('keeps at most 100 files, dropping the oldest first', async () => {
    staticFiles()
    const worker = startWorker()

    for (let n = 1; n <= 101; n += 1) await worker.request(`${ORIGIN}/_next/static/chunks/${n}.js`)

    const kept = await worker.kept()
    expect(kept).toHaveLength(100)
    expect(kept[0]).toBe(`${ORIGIN}/_next/static/chunks/2.js`)
  })

  it('takes over at once and clears caches of older workers', async () => {
    staticFiles()
    const worker = startWorker()
    await worker.request(`${ORIGIN}/_next/static/chunks/app.js`)
    const current = await worker.caches.keys()
    await worker.caches.open('turaco-old')

    await worker.lifecycle('install')
    await worker.lifecycle('activate')

    expect(worker.self.skipWaiting).toHaveBeenCalled()
    expect(worker.self.clients.claim).toHaveBeenCalled()
    expect(await worker.caches.keys()).toEqual(current)
  })
})
