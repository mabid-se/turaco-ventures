import type { NextConfig } from 'next'
import { env } from './src/env.js'
import { apiRewrites } from './src/lib/api/rewrites'
import { IMAGE_HOSTS } from './src/lib/constants'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // API photos (spec M1-01 Decision 2): only these https hosts; RemotePhoto shows a neutral block for any other.
  images: { remotePatterns: IMAGE_HOSTS.map((hostname) => ({ protocol: 'https', hostname })) },
  // Dev only: lets a phone on the home network open the dev server by the laptop's IP (http://192.168.x.x:3000).
  // Without it Next blocks its dev scripts for that address, so the page never hydrates and buttons do nothing.
  allowedDevOrigins: ['192.168.*.*'],
  // Auth and logged-in API calls go through this domain to the API (spec M2-00 AC-1, decision 23).
  rewrites: async () => apiRewrites(env.NEXT_PUBLIC_API_URL),
}

export default nextConfig
