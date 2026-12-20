'use client'

import { ACCOUNT_NAV_ITEMS, ACCOUNT_PAGE_LINK } from '@/lib/account'
import { isActiveLink } from '@/lib/utils'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

/** Overview is current on `/account` only; the other tabs on their page and the pages inside them. */
const isCurrent = (pathname: string, link: string) =>
  link === ACCOUNT_PAGE_LINK ? pathname === link : isActiveLink(pathname, link)

/**
 * The account tabs under the navy band (spec M5-01 AC-1, M5-10 Q3 A): one row of pills that scrolls sideways on a
 * phone, with the current tab scrolled into view and marked `aria-current="page"`.
 */
const AccountTabs = () => {
  const pathname = usePathname() ?? ''
  const currentRef = useRef<HTMLAnchorElement>(null)
  // Braces matter: newer Chrome returns a value from scrollIntoView, and React would call it as a clean-up.
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [pathname])

  return (
    <nav aria-label="Your account" className="-mx-gutter mt-8 scrollbar-none overflow-x-auto px-gutter pb-4">
      <ul className="flex w-max gap-1 rounded-full bg-inverse-foreground/5 p-1">
        {ACCOUNT_NAV_ITEMS.map(({ name, link, icon: Icon }) => {
          const currentProps = isCurrent(pathname, link) ? { ref: currentRef, 'aria-current': 'page' as const } : {}
          return (
            <li key={link}>
              <Link
                href={link}
                {...currentProps}
                className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap text-inverse-muted transition duration-150 hover:bg-inverse-foreground/10 hover:text-inverse-foreground active:scale-98 aria-[current=page]:bg-inverse-foreground aria-[current=page]:text-inverse motion-reduce:transition-none"
              >
                <Icon className="size-4" aria-hidden="true" />
                {name}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default AccountTabs
