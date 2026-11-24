'use client'

import {
  Command,
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@/app/_components/ui/command'
import { useSignOut } from '@/hooks/use-sign-out'
import { useCommandState } from 'cmdk'
import { type AdminNavItem, LOGIN_PAGE_LINK, PROFILE_PAGE_LINK } from '@/lib/auth'
import { HOME_PAGE_LINK } from '@/lib/constants'
import { ExternalLink, LogOut, User } from 'lucide-react'
import { useRouter } from 'next/navigation'

import { AREA_ICONS } from './AdminNav'

type CommandPaletteProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The pages the role may open: the same list as the menu (AC-4). */
  items: AdminNavItem[]
  /** Puts focus back where it was when the palette opened. */
  onCloseAutoFocus?: (event: Event) => void
}

const ICON = 'size-4 shrink-0 text-muted-foreground'

/**
 * "No pages match your search" in a status region that stays mounted, so screen readers hear it when a search finds
 * nothing (WCAG 4.1.3); cmdk's own empty block mounts with its text, which is not announced reliably.
 */
const NoMatchStatus = () => {
  const count = useCommandState((state) => state.filtered.count)
  return (
    <p role="status" className="py-6 text-center text-sm text-muted-foreground empty:hidden">
      {count === 0 && 'No pages match your search'}
    </p>
  )
}

/**
 * "Search and go to" (spec M2-03 AC-11, m2-07 palette): the role's pages under "Go to" and the account actions under
 * "Account". Typing filters, the arrows move, Enter opens and closes; Escape closes and focus returns (Radix Dialog).
 */
const CommandPalette = ({ open, onOpenChange, items, onCloseAutoFocus }: CommandPaletteProps) => {
  const router = useRouter()
  const { signOut } = useSignOut()

  const go = (link: string) => {
    onOpenChange(false)
    router.push(link)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      onCloseAutoFocus={onCloseAutoFocus}
      title="Search and go to"
      description="Search the admin pages you can open"
    >
      <Command label="Search pages">
        <CommandInput placeholder="Search pages">
          <kbd className="rounded-md border bg-muted px-1.5 py-0.5 text-xs font-semibold">Esc</kbd>
        </CommandInput>
        <CommandList>
          <NoMatchStatus />
          <CommandGroup heading="Go to">
            {items.map((item) => {
              const Icon = AREA_ICONS[item.area]
              return (
                <CommandItem key={item.link} value={item.name} onSelect={() => go(item.link)}>
                  <Icon aria-hidden="true" className={ICON} />
                  <span className="flex-1">{item.name}</span> <CommandShortcut>{item.section}</CommandShortcut>
                </CommandItem>
              )
            })}
          </CommandGroup>
          <CommandGroup heading="Account" className="mt-2">
            <CommandItem value="Profile" onSelect={() => go(PROFILE_PAGE_LINK)}>
              <User aria-hidden="true" className={ICON} />
              Profile
            </CommandItem>
            <CommandItem value="View website" onSelect={() => go(HOME_PAGE_LINK)}>
              <ExternalLink aria-hidden="true" className={ICON} />
              View website
            </CommandItem>
            <CommandItem value="Sign out" onSelect={() => void signOut(LOGIN_PAGE_LINK)}>
              <LogOut aria-hidden="true" className={ICON} />
              Sign out
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}

export default CommandPalette
