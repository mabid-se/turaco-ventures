import type { NextConfig } from 'next'
import './src/env.js'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Dev only: lets a phone on the home network open the dev server by the laptop's IP (http://192.168.x.x:3000).
  // Without it Next blocks its dev scripts for that address, so the page never hydrates and buttons do nothing.
  allowedDevOrigins: ['192.168.*.*'],
}

export default nextConfig
