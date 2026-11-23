'use client'

import { ADMIN_RAIL_COOKIE, type AdminNavItem } from '@/lib/auth'
import { PanelLeft } from 'lucide-react'
import { useState } from 'react'

import AdminLogo from './AdminLogo'
import AdminNav from './AdminNav'

type AdminSidebarProps = {
  items: AdminNavItem[]
  currentPath: string
  /** The rail's state from the cookie, read by the server so the first paint is right (AC-6). */
  railOpen: boolean
}

/**
 * The desktop sidebar from 1024 px (spec M2-03 AC-3, AC-6; m2-07 layout A): an icon rail that "Expand menu" pins
 * open with labels. The choice is kept for a year in a cookie, so the next page opens the same way.
 */
const AdminSidebar = ({ items, currentPath, railOpen }: AdminSidebarProps) => {
  const [isOpen, setIsOpen] = useState(railOpen)

  const state = isOpen ? 'open' : 'closed'

  const toggle = () => {
    const next = isOpen ? 'closed' : 'open'
    setIsOpen(!isOpen)
    document.cookie = `${ADMIN_RAIL_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
  }

  return (
    <div id="admin-rail" data-state={state} className="group/rail sticky top-0 hidden h-dvh shrink-0 lg:block">
      <aside
        aria-label="Admin menu"
        className="flex h-full w-18 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground group-data-[state=open]/rail:w-64"
      >
        <div className="flex h-16 shrink-0 items-center px-4 group-data-[state=closed]/rail:justify-center group-data-[state=closed]/rail:px-0">
          <AdminLogo />
        </div>
        <AdminNav items={items} currentPath={currentPath} />
        <div className="shrink-0 border-t border-sidebar-border p-3">
          <button
            type="button"
            aria-controls="admin-rail"
            aria-expanded={isOpen}
            onClick={toggle}
            className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-semibold text-sidebar-foreground/85 group-data-[state=closed]/rail:justify-center group-data-[state=closed]/rail:px-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <PanelLeft aria-hidden="true" className="size-5 shrink-0" />
            <span className="group-data-[state=closed]/rail:sr-only">{isOpen ? 'Collapse menu' : 'Expand menu'}</span>
          </button>
        </div>
      </aside>
    </div>
  )
}

export default AdminSidebar
