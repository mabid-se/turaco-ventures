// Build check (spec M7-02 AC-4, AC-5): run after `npm run build`. Every public page loads at most BUDGET_KB of
// JavaScript before compression and is served from cache; admin, account and sign-in pages are listed only. The limit:
// 1,000 KB (M7-02 Q1 A), raised to 1,250 KB (owner, December 13th, 2026), then 1,150 KB once zod and Sentry left the
// first load (spec M7-12 AC-7, December 14th, 2026: `/request-quote`, the largest, at 1,118 KB, rounded up).
// Node runs this file as it is (type stripping), so it uses no TypeScript-only syntax and no path aliases.
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

export const BUDGET_KB = 1150

/** Pages staff or signed-in customers use: measured, not limited (spec M7-02 Non-goals). */
const LISTED_ONLY = [
  '/admin',
  '/account',
  '/403',
  '/status',
  '/maintenance',
  '/_global-error',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/accept-invite',
]
/** Public pages that must render on each request: a shared quotation link (private data). */
const PER_REQUEST = ['/q/[token]']

type RouteStat = { route: string; firstLoadUncompressedJsBytes: number }
type PrerenderManifest = { routes: Record<string, unknown>; dynamicRoutes: Record<string, unknown> }
export type BundleRow = { route: string; kb: number; limited: boolean }

const isUnder = (route: string, prefix: string) => route === prefix || route.startsWith(`${prefix}/`)
const kbText = (kb: number) => `${kb.toLocaleString('en-US')} KB`

export function checkBundles(stats: RouteStat[], prerender: PrerenderManifest) {
  const rows: BundleRow[] = stats
    .map((stat) => ({
      route: stat.route,
      kb: Math.round(stat.firstLoadUncompressedJsBytes / 1024),
      limited: !LISTED_ONLY.some((prefix) => isUnder(stat.route, prefix)),
    }))
    .sort((a, b) => b.kb - a.kb)
  const failures: string[] = []
  for (const row of rows.filter((each) => each.limited)) {
    if (row.kb > BUDGET_KB)
      failures.push(`${row.route} loads ${kbText(row.kb)} of JavaScript; the limit is ${kbText(BUDGET_KB)}`)
    const isCached = row.route in prerender.routes || row.route in prerender.dynamicRoutes
    if (!isCached && !PER_REQUEST.includes(row.route))
      failures.push(`${row.route} renders on each request; public pages must be served from cache`)
  }
  return { rows, failures }
}

/** The browser files that hold one of the API's addresses: none may (spec M9-09 AC-10). */
export const filesNaming = (files: { name: string; text: string }[], addresses: string[]) =>
  files.flatMap(({ name, text }) => {
    const found = addresses.find((address) => text.includes(address))
    return found ? [`${name} holds the API's address (${found})`] : []
  })

/** The live API, a local one, and whatever this build was given. */
const API_ADDRESSES = ['onrender.com', 'localhost:4000', process.env.NEXT_PUBLIC_API_URL ?? ''].filter(Boolean)

const browserFiles = () =>
  readdirSync('.next/static', { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith('.js'))
    .map((name) => ({ name, text: readFileSync(path.join('.next/static', name), 'utf8') }))

const readJson = (file: string) => JSON.parse(readFileSync(path.join('.next', file), 'utf8'))

if (process.argv[1]?.endsWith('check-bundles.ts')) {
  const { rows, failures } = checkBundles(
    readJson('diagnostics/route-bundle-stats.json'),
    readJson('prerender-manifest.json'),
  )
  failures.push(...filesNaming(browserFiles(), API_ADDRESSES))
  for (const row of rows)
    console.log(`${kbText(row.kb).padStart(9)}  ${row.route}${row.limited ? '' : '  (not limited)'}`)
  if (failures.length > 0) {
    console.error(`\nBuild check failed (spec M7-02, M9-09):\n- ${failures.join('\n- ')}`)
    process.exit(1)
  }
  console.log(
    `\nBuild check passed: every public page is at most ${kbText(BUDGET_KB)} and served from cache, and no file names the API.`,
  )
}
