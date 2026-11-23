'use client'

import ThemeToggle from '@/app/_components/layout/SiteHeader/ThemeToggle'
import { Button } from '@/app/_components/ui/button'
import type { Me } from '@/hooks/use-me'
import type { AdminNavItem } from '@/lib/auth'
import { HOME_PAGE_LINK } from '@/lib/constants'
import { ExternalLink, Search } from 'lucide-react'
import Link from 'next/link'

import AdminMobileMenu from './AdminMobileMenu'
import AdminUserMenu from './AdminUserMenu'

type AdminTopbarProps = {
  title: string
  items: AdminNavItem[]
  currentPath: string
  user: Me
  /** Opens the command palette (AC-11). */
  onSearch: () => void
}

/**
 * The admin topbar (spec M2-03 AC-5, m2-07 layout A): the phone menu button, the page title, the "Search or jump to"
 * button for the command palette (Ctrl K), the theme toggle, "View website" and the user menu.
 */
const AdminTopbar = ({ title, items, currentPath, user, onSearch }: AdminTopbarProps) => (
  <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-md">
    <div className="flex h-16 items-center gap-2 px-4 sm:px-6 lg:px-8">
      <AdminMobileMenu items={items} currentPath={currentPath} />
      <p className="truncate text-sm font-semibold text-muted-foreground">{title}</p>
      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          aria-label="Search or jump to"
          aria-keyshortcuts="Control+K"
          onClick={onSearch}
          className="mr-1 flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full border bg-card px-3 text-sm text-muted-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground lg:w-72 lg:justify-start"
        >
          <Search aria-hidden="true" className="size-4 shrink-0" />
          <span className="sr-only lg:not-sr-only">Search or jump to</span>
          <kbd className="ml-auto hidden rounded-md border bg-muted px-1.5 py-0.5 text-xs font-semibold lg:inline">
            Ctrl K
          </kbd>
        </button>
        <ThemeToggle />
        <Button asChild variant="ghost" className="hidden w-11 px-0 sm:inline-flex xl:w-auto xl:px-4">
          <Link href={HOME_PAGE_LINK} aria-label="View website">
            <ExternalLink aria-hidden="true" />
            <span className="sr-only xl:not-sr-only">View website</span>
          </Link>
        </Button>
        <AdminUserMenu user={user} />
      </div>
    </div>
  </header>
)

export default AdminTopbar
