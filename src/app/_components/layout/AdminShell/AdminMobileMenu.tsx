'use client'

import { Button } from '@/app/_components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/app/_components/ui/sheet'
import type { AdminNavItem } from '@/lib/auth'
import { Menu } from 'lucide-react'
import { useState } from 'react'

import AdminLogo from './AdminLogo'
import AdminNav from './AdminNav'

type AdminMobileMenuProps = { items: AdminNavItem[]; currentPath: string }

/**
 * The admin menu below 1024 px (spec M2-03 AC-6): "Open menu" opens it as a sheet from the left. Radix closes it on
 * Escape, the close button or the backdrop and returns focus to the button; choosing a link closes it too.
 */
const AdminMobileMenu = ({ items, currentPath }: AdminMobileMenuProps) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button type="button" variant="ghost" size="icon" aria-label="Open menu" className="-ml-2 lg:hidden">
          <Menu aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        aria-describedby={undefined}
        className="w-72 gap-0 bg-sidebar p-0 text-sidebar-foreground lg:hidden"
      >
        <SheetTitle className="sr-only">Admin menu</SheetTitle>
        <div className="flex h-16 shrink-0 items-center px-4">
          <AdminLogo />
        </div>
        <AdminNav items={items} currentPath={currentPath} onNavigate={() => setIsOpen(false)} />
      </SheetContent>
    </Sheet>
  )
}

export default AdminMobileMenu
