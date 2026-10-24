import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'
import { Barlow, Fraunces } from 'next/font/google'
import { TRPCReactProvider } from '@/trpc/react'
import { cn } from '@/lib/utils'

// Self-hosted at build time by next/font, so no CDN request at runtime.
const barlow = Barlow({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-barlow',
})

const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['SOFT', 'WONK', 'opsz'],
  variable: '--font-fraunces',
})

export const metadata: Metadata = {
  title: 'Turaco Ventures',
  description: 'Domestic tourism in Pakistan.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={cn(barlow.variable, fraunces.variable)}>
      <body>
        <TRPCReactProvider>{children}</TRPCReactProvider>
      </body>
    </html>
  )
}
