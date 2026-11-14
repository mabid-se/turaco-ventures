import type { MetadataRoute } from 'next'

import { env } from '@/env'
import { getAllTrips, getDestinations } from '@/lib/api/public'
import { destinationDetailLink, tripDetailLink } from '@/lib/constants'
import { PAGE_SEO } from '@/lib/seo'

// Refreshed every five minutes, like the pages (spec M1-07 AC-5).
export const revalidate = 300

/**
 * sitemap.xml (spec M1-07 AC-5, AC-6): the fixed public pages, then every published destination and trip. A failed
 * list is logged by its loader and left out, so the fixed pages always show and the build never needs the API. The
 * API sends no update time, so the entries carry only their URL.
 */
const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const [destinations, trips] = await Promise.all([getDestinations(), getAllTrips()])
  const paths = new Set([
    ...Object.values(PAGE_SEO).map((page) => page.path),
    ...(destinations ?? []).map((destination) => destinationDetailLink(destination.slug)),
    ...(trips ?? []).map((trip) => tripDetailLink(trip.slug)),
  ])
  return [...paths].map((path) => ({ url: new URL(path, env.NEXT_PUBLIC_SITE_URL).toString() }))
}

export default sitemap
