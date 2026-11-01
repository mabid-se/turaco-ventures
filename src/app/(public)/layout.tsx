import type { ReactNode } from 'react'

import { SiteFooter } from '@/app/_components/layout/SiteFooter'
import { SiteHeader } from '@/app/_components/layout/SiteHeader'
import { WhatsAppButton } from '@/app/_components/layout/WhatsAppButton'

// Every public page shares the site frame (spec M0-04 AC-1). /status and later /admin and /account stay outside.
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-70 rounded-full bg-primary px-4 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  )
}
