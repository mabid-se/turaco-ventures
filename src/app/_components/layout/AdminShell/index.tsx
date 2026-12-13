'use client'

import SkipLink from '@/app/_components/layout/SkipLink'
import { Toaster } from '@/app/_components/ui/sonner'
import { useCommandPalette } from '@/hooks/use-command-palette'
import { useInstallSupport } from '@/hooks/use-install-prompt'
import type { Me } from '@/hooks/use-me'
import { adminNavFor, isAdminLinkActive } from '@/lib/auth'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

import AdminSidebar from './AdminSidebar'
import AdminTopbar from './AdminTopbar'
import CommandPalette from './CommandPalette'

type AdminShellProps = {
  user: Me
  /** The rail's pinned state from the cookie (AC-6). */
  railOpen: boolean
  /** The topbar title for a page outside the menu (`/403`); otherwise the current menu item names it. */
  title?: string
  children: ReactNode
}

/**
 * The admin shell every staff page uses (spec M2-03 AC-3 to AC-6, AC-11; m2-07 layout A): the role's menu in the
 * rail (sheet on phones), the topbar, the page in `<main>`, the Ctrl K command palette and the installable app
 * (M6-07). The layout has already checked the role; hiding items is not security, the API decides every request.
 */
const AdminShell = ({ user, railOpen, title, children }: AdminShellProps) => {
  const currentPath = usePathname() ?? ''
  const items = adminNavFor(user.role)
  const { isOpen, setIsOpen, restoreFocus } = useCommandPalette()
  // The staff app (spec M6-07): catch the browser's install offer and register the service worker.
  useInstallSupport()
  const pageTitle = title ?? items.find((item) => isAdminLinkActive(currentPath, item.link))?.name ?? ''

  return (
    <div className="flex min-h-dvh bg-background">
      <SkipLink />
      <AdminSidebar items={items} currentPath={currentPath} railOpen={railOpen} />
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <AdminTopbar
          title={pageTitle}
          items={items}
          currentPath={currentPath}
          user={user}
          onSearch={() => setIsOpen(true)}
        />
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl px-4 py-6 focus:outline-none sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>
      <CommandPalette open={isOpen} onOpenChange={setIsOpen} items={items} onCloseAutoFocus={restoreFocus} />
      <Toaster />
    </div>
  )
}

export default AdminShell
