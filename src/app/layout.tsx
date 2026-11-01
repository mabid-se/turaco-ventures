import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'
import { Barlow, Fraunces } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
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
    // suppressHydrationWarning: next-themes sets the theme class on <html> before React hydrates (spec M0-04 AC-5).
    <html lang="en" className={cn(barlow.variable, fraunces.variable)} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TRPCReactProvider>{children}</TRPCReactProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
