import QuoteDialog from '@/app/(public)/_components/quick-quote/QuoteDialog'
import SiteFooter from '@/app/_components/layout/SiteFooter'
import SiteHeader from '@/app/_components/layout/SiteHeader'
import WhatsAppButton from '@/app/_components/layout/WhatsAppButton'
import { Toaster } from '@/app/_components/ui/sonner'
import { env } from '@/env'
import { getQuoteOptions } from '@/lib/api/public'
import Link from 'next/link'
import React from 'react'

/**
 * Every public page shares the site frame (spec M0-04 AC-1). /status, /admin and /account stay outside. The frame holds
 * the one quote dialog that every "Request a quote" button opens (spec M4-07 AC-8); its lists load on the server.
 */
const PublicLayout = async ({ children }: { children: React.ReactNode }) => (
  <QuoteDialog
    options={await getQuoteOptions()}
    siteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
    isProduction={process.env.NODE_ENV === 'production'}
  >
    <Link
      href="#main"
      className="sr-only z-70 rounded-full bg-primary px-4 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:px-4 focus:py-3"
    >
      Skip to content
    </Link>
    <SiteHeader />
    <main id="main">{children}</main>
    <SiteFooter />
    <WhatsAppButton />
    {/* Form failures show a toast (spec M1-02 Decision 1). */}
    <Toaster />
  </QuoteDialog>
)

export default PublicLayout
