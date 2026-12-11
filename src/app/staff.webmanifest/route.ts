import { APP_SHORT_NAME, SITE_NAME } from '@/lib/constants'
import type { MetadataRoute } from 'next'

/** Sand, the light page background (DESIGN.md `--background`): a manifest needs a plain color, not a CSS token. */
const SAND = '#faf6ee'
const START_PAGE = '/admin/trip-runs'

const manifest: MetadataRoute.Manifest = {
  name: SITE_NAME,
  short_name: APP_SHORT_NAME,
  description: `Trip runs, expenses and payments for the ${SITE_NAME} team.`,
  id: START_PAGE,
  start_url: START_PAGE,
  scope: '/',
  display: 'standalone',
  theme_color: SAND,
  background_color: SAND,
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}

export const dynamic = 'force-static'

/**
 * The staff app's web manifest (spec M6-07 AC-1, Q3 A): it opens at the trip runs list, full-screen. Only the /admin
 * layout links it (AC-2); a root `app/manifest.ts` would be linked on every public page too.
 */
export const GET = () => Response.json(manifest, { headers: { 'Content-Type': 'application/manifest+json' } })
