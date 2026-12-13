import { Barlow, Fraunces } from 'next/font/google'

// Self-hosted at build time by next/font, so no CDN request at runtime. Shared by the root layout and the root
// fallback page, which draws its own <html> (spec M7-04 AC-5).
export const barlow = Barlow({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-barlow' })

export const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['SOFT', 'WONK', 'opsz'],
  variable: '--font-fraunces',
})
