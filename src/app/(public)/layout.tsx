import QuoteDialog from '@/app/(public)/_components/quick-quote/QuoteDialog'
import ConsentBanner from '@/app/_components/layout/ConsentBanner'
import CopyGuard from '@/app/_components/layout/CopyGuard'
import SiteFooter from '@/app/_components/layout/SiteFooter'
import SiteHeader from '@/app/_components/layout/SiteHeader'
import SkipLink from '@/app/_components/layout/SkipLink'
import WhatsAppButton from '@/app/_components/layout/WhatsAppButton'
import { Toaster } from '@/app/_components/ui/sonner'
import { env } from '@/env'
import { getQuoteOptions } from '@/lib/api/public'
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
    <SkipLink />
    <CopyGuard />
    {/* Right after the skip link, before the footer that makes room for it (spec M7-10 AC-8). */}
    <ConsentBanner />
    <SiteHeader />
    <main id="main" tabIndex={-1} className="focus:outline-none">
      {children}
    </main>
    <SiteFooter />
    <WhatsAppButton />
    {/* Form failures show a toast (spec M1-02 Decision 1). */}
    <Toaster />
  </QuoteDialog>
)

export default PublicLayout
