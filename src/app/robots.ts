import type { MetadataRoute } from 'next'

import { env } from '@/env'

/** Paths crawlers skip: staff, customer and share pages, the status page and the API proxy (spec M1-07 AC-4). */
const PRIVATE_PATHS = ['/admin', '/account', '/q/', '/status', '/api/']

/**
 * robots.txt (spec M1-07 AC-4). Only a Vercel Production build lets crawlers in and names the sitemap; previews, local
 * and CI builds disallow everything, so preview URLs are never crawled. Those pages also carry their own noindex.
 */
const robots = (): MetadataRoute.Robots => {
  if (process.env.VERCEL_ENV !== 'production') return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
    sitemap: new URL('/sitemap.xml', env.NEXT_PUBLIC_SITE_URL).toString(),
  }
}

export default robots
