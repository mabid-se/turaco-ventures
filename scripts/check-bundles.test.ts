import { describe, expect, it } from 'vitest'

import { BUDGET_KB, checkBundles, filesNaming } from './check-bundles'

const KB = 1024
const stat = (route: string, kb: number) => ({ route, firstLoadUncompressedJsBytes: kb * KB })
const cached = (...routes: string[]) => ({
  routes: Object.fromEntries(routes.filter((route) => !route.includes('[')).map((route) => [route, {}])),
  dynamicRoutes: Object.fromEntries(routes.filter((route) => route.includes('[')).map((route) => [route, {}])),
})

describe('build check (spec M7-02 AC-4, AC-5)', () => {
  it('limits a public page to 1,150 KB of JavaScript (spec M7-12 AC-7: the largest page, 1,118 KB, rounded up)', () => {
    expect(BUDGET_KB).toBe(1150)
  })

  it('passes public pages at or under the limit that are served from cache', () => {
    const result = checkBundles([stat('/', 900), stat('/trips/[slug]', 1150)], cached('/', '/trips/[slug]'))
    expect(result.failures).toEqual([])
  })

  it('fails a public page over the limit, naming the page and its size', () => {
    const result = checkBundles([stat('/privacy', 1342)], cached('/privacy'))
    expect(result.failures).toEqual(['/privacy loads 1,342 KB of JavaScript; the limit is 1,150 KB'])
  })

  it('fails a public page that renders on each request instead of from cache', () => {
    const result = checkBundles([stat('/trips', 800)], cached())
    expect(result.failures).toEqual(['/trips renders on each request; public pages must be served from cache'])
  })

  it('lists admin, account and sign-in pages without limiting them', () => {
    const result = checkBundles(
      [stat('/admin/trips/new', 1728), stat('/account/quotes', 1371), stat('/login', 1430)],
      cached(),
    )
    expect(result.failures).toEqual([])
    expect(result.rows.map((row) => [row.route, row.kb, row.limited])).toEqual([
      ['/admin/trips/new', 1728, false],
      ['/login', 1430, false],
      ['/account/quotes', 1371, false],
    ])
  })

  it('lets the shared quote link page render on each request', () => {
    expect(checkBundles([stat('/q/[token]', 900)], cached()).failures).toEqual([])
  })
})

describe("build check, the API's address (spec M9-09 AC-10)", () => {
  const files = [
    { name: 'chunks/one.js', text: 'fetch(location.origin+"/api/v1/me")' },
    { name: 'chunks/two.js', text: 'const a="https://api.example.test"' },
  ]

  it('names each browser file that holds an API address', () => {
    expect(filesNaming(files, ['https://api.example.test', 'localhost:4000'])).toEqual([
      "chunks/two.js holds the API's address (https://api.example.test)",
    ])
  })

  it('passes when no file holds one', () => {
    expect(filesNaming(files.slice(0, 1), ['https://api.example.test'])).toEqual([])
  })
})
