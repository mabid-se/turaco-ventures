import { env } from '@/env'
import { LOGO_ICON, SITE_DESCRIPTION, SITE_NAME } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { TRPCReactProvider } from '@/trpc/react'
import type { Metadata } from 'next'
import { ThemeProvider } from 'next-themes'
import { Barlow, Fraunces } from 'next/font/google'
import type { ReactNode } from 'react'
import './globals.css'

// Self-hosted at build time by next/font, so no CDN request at runtime.
const barlow = Barlow({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-barlow' })

const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['SOFT', 'WONK', 'opsz'],
  variable: '--font-fraunces',
})

// metadataBase is set once here, so every page's canonical, Open Graph and Twitter URLs are absolute (spec M1-07 AC-1).
export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  icons: { icon: LOGO_ICON },
}

const RootLayout = ({ children }: { children: ReactNode }) => (
  // suppressHydrationWarning: next-themes sets the theme class on <html> before React hydrates (spec M0-04 AC-5).
  <html lang="en" className={cn(barlow.variable, fraunces.variable)} suppressHydrationWarning>
    <body>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <TRPCReactProvider>{children}</TRPCReactProvider>
      </ThemeProvider>
    </body>
  </html>
)

export default RootLayout
