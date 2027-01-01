import { withSentryConfig } from '@sentry/nextjs/config'
import type { NextConfig } from 'next'
import { env } from './src/env.js'
import { apiRewrites } from './src/lib/api/rewrites'
import { contentSecurityPolicy } from './src/lib/content-security-policy'
import { IMAGE_HOSTS } from './src/lib/photos'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // API photos (spec M1-01 Decision 2): only these https hosts; RemotePhoto shows a neutral block for any other.
  // Spec M7-02 AC-10: a resized photo is kept 31 days (Q2 A; an uploaded photo gets a new address when replaced, so it
  // never shows stale) and served as WebP only (Q3 A), so each photo is resized once against Vercel's free image limit.
  images: {
    remotePatterns: IMAGE_HOSTS.map((hostname) => ({ protocol: 'https', hostname })),
    minimumCacheTTL: 31 * 24 * 60 * 60,
    formats: ['image/webp'],
  },
  // Dev only: lets a phone on the home network open the dev server by the laptop's IP (http://192.168.x.x:3000).
  // Without it Next blocks its dev scripts for that address, so the page never hydrates and buttons do nothing.
  allowedDevOrigins: ['192.168.*.*'],
  // Spec M9-08: src/proxy.ts sends the script rule with every page it runs on. A page address with a dot is not one of
  // them, so it gets the normal rule here; never the service worker, which would then follow it too.
  headers: async () => [
    { source: '/:path*', headers: [{ key: 'X-Frame-Options', value: 'DENY' }] },
    {
      source: '/((?!_next/|sw\\.js$|admin/|account/|q/).*\\..*)',
      headers: [
        {
          key: 'Content-Security-Policy',
          value: contentSecurityPolicy({ isDevelopment: process.env.NODE_ENV === 'development' }),
        },
      ],
    },
  ],
  // Auth and logged-in API calls go through this domain to the API (spec M2-00 AC-1, decision 23).
  rewrites: async () => apiRewrites(env.NEXT_PUBLIC_API_URL),
}

// Error reporting (spec M7-03). With SENTRY_AUTH_TOKEN, SENTRY_ORG and SENTRY_PROJECT (Vercel build variables) the
// build uploads source maps so stack traces are readable, then deletes them so the site never serves them (AC-8).
// Without the token the build skips the upload and still works.
export default withSentryConfig(nextConfig, {
  silent: !process.env.CI,
  telemetry: false,
  widenClientFileUpload: true,
  sourcemaps: { delete: true },
  // No performance tracing in this slice, so router transitions are not instrumented.
  suppressOnRouterTransitionStartWarning: true,
  // Spec M7-02 AC-4: the browser bundle drops the SDK's tracing and debug code, which M7-03 does not use.
  bundleSizeOptimizations: { excludeTracing: true, excludeDebugStatements: true },
})
