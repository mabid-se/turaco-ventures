'use client'

import QuoteLink from '@/app/(public)/_components/quick-quote/QuoteLink'
import AccountMenu from '@/app/_components/layout/SiteHeader/AccountMenu'
import MainNav from '@/app/_components/layout/SiteHeader/MainNav'
import MobileMenu from '@/app/_components/layout/SiteHeader/MobileMenu'
import ThemeToggle from '@/app/_components/layout/SiteHeader/ThemeToggle'
import FreshLink from '@/app/_components/shared/FreshLink'
import { Button } from '@/app/_components/ui/button'
import { useMe } from '@/hooks/use-me'
import { useScrolled } from '@/hooks/use-scrolled'
import { LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { HOME_PAGE_LINK, LOGO_LIGHT, LOGO_ON_DARK, SITE_NAME, SITE_TAGLINE } from '@/lib/constants'
import { isOverlayRoute } from '@/lib/utils'
import { LogIn } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

/**
 * Site header (spec M0-04 AC-2 to AC-6), from the approved m1-01 landing mockup. Solid by default; on an overlay
 * route (photo hero) it is transparent until the visitor scrolls or opens the menu. Both logo files are in the DOM;
 * data-solid and the dark class pick one (Logo.png only on the solid light header).
 */
const SiteHeader = () => {
  const currentPath = usePathname() ?? HOME_PAGE_LINK
  const isScrolled = useScrolled(8)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const isOverlay = isOverlayRoute(currentPath)
  const isSolid = !isOverlay || isScrolled || isMenuOpen
  const { user, isLoading } = useMe()
  // "Sign in" while signed out, back to this page afterwards (spec M2-01 AC-9); nothing while the header still checks.
  const signInLink = !isLoading && !user ? withNext(LOGIN_PAGE_LINK, currentPath) : null

  return (
    <header
      data-overlay={isOverlay}
      data-solid={isSolid}
      className="group/header sticky top-0 z-60 border-b bg-background/95 text-foreground shadow-sm backdrop-blur transition-colors duration-200 data-[overlay=true]:fixed data-[overlay=true]:inset-x-0 data-[solid=false]:border-transparent data-[solid=false]:bg-transparent data-[solid=false]:text-inverse-foreground data-[solid=false]:shadow-none data-[solid=false]:backdrop-blur-none"
    >
      <div className="mx-auto flex h-header w-full max-w-page items-center gap-3 px-gutter">
        {/* Named by its words plus ", home" (WCAG 2.5.3 label in name; the tagline is hidden, spec M7-01). */}
        <Link href={HOME_PAGE_LINK} className="flex min-h-11 items-center gap-3 rounded-lg">
          {/* The artwork is 1460 x 1257 px; 51 x 44 keeps that ratio at h-11. */}
          <Image
            src={LOGO_LIGHT}
            alt=""
            width={51}
            height={44}
            className="hidden h-11 w-auto group-data-[solid=true]/header:block dark:group-data-[solid=true]/header:hidden"
          />
          <Image
            src={LOGO_ON_DARK}
            alt=""
            width={51}
            height={44}
            className="h-11 w-auto group-data-[solid=true]/header:hidden dark:group-data-[solid=true]/header:block"
          />
          <span className="flex flex-col leading-none">
            <span className="font-heading text-lg font-semibold">
              {SITE_NAME}
              <span className="sr-only">, home</span>
            </span>
            <span
              aria-hidden="true"
              className="mt-1 hidden text-xs font-semibold tracking-tagline uppercase opacity-80 xs:block"
            >
              {SITE_TAGLINE}
            </span>
          </span>
        </Link>
        <MainNav currentPath={currentPath} />
        <div className="ml-auto flex items-center gap-1 lg:ml-2">
          <ThemeToggle />
          {isLoading && <span aria-hidden="true" className="hidden size-11 lg:block" />}
          {signInLink && (
            <Button asChild variant="ghost" size="icon" className="hidden lg:inline-flex xl:w-auto xl:px-4">
              <FreshLink href={signInLink}>
                <LogIn aria-hidden="true" />
                <span className="sr-only xl:not-sr-only">Sign in</span>
              </FreshLink>
            </Button>
          )}
          <Button asChild className="hidden sm:inline-flex">
            <QuoteLink opening={{}}>Request a quote</QuoteLink>
          </Button>
          {user && <AccountMenu user={user} />}
          <MobileMenu
            currentPath={currentPath}
            isOpen={isMenuOpen}
            onOpenChange={setIsMenuOpen}
            signInLink={signInLink}
          />
        </div>
      </div>
    </header>
  )
}

export default SiteHeader
