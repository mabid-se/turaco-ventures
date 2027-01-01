import { env } from '@/env'
import { barlow, fraunces } from '@/lib/fonts'
import { LOGO_ICON, SITE_DESCRIPTION, SITE_NAME } from '@/lib/constants'
import { THEME_SCRIPT } from '@/lib/content-security-policy'
import { cn } from '@/lib/utils'
import VisitReporter from '@/app/_components/layout/VisitReporter'
import QueryProvider from '@/trpc/query-provider'
import type { Metadata } from 'next'
import { ThemeProvider } from 'next-themes'
import type { ReactNode } from 'react'
import './globals.css'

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
      {/* Spec M9-08 AC-7: our theme script runs; next-themes' own, whose text changes per build, stays plain text. */}
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
        scriptProps={{ type: 'text/plain' }}
      >
        <QueryProvider>{children}</QueryProvider>
        {/* One report per visit, from every page but /admin and /status (spec M7-08 AC-6). */}
        <VisitReporter />
      </ThemeProvider>
    </body>
  </html>
)

export default RootLayout
