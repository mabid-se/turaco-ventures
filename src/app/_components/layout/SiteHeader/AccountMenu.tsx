'use client'

import { Badge } from '@/app/_components/ui/badge'
import { Button } from '@/app/_components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/app/_components/ui/dropdown-menu'
import type { Me } from '@/hooks/use-me'
import { useSignOut } from '@/hooks/use-sign-out'
import { ADMIN_PAGE_LINK, isStaff, PROFILE_PAGE_LINK, ROLE_LABELS } from '@/lib/auth'
import { LayoutDashboard, LogOut, User } from 'lucide-react'
import Link from 'next/link'

/** The first letters of the first two words of the name ("Amna Siddiqui" is "AS"). */
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('')

const ITEM = 'min-h-11 cursor-pointer gap-3 rounded-lg px-3 font-semibold'

/**
 * The signed-in account menu in the public header (spec M2-01 AC-9, m1-01 header): name, email, the role badge and
 * "Admin" for staff, "Profile" for everyone (Q2), and "Sign out". Hiding Admin is not security: the API decides.
 */
const AccountMenu = ({ user }: { user: Me }) => {
  const { signOut } = useSignOut()
  const staff = isStaff(user.role)

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="secondary" size="icon" aria-label="Account menu" className="font-semibold">
          {initialsOf(user.name)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="z-70 w-72 rounded-xl p-2">
        <DropdownMenuLabel className="px-3 py-2 font-normal">
          <span className="flex flex-wrap items-center gap-2 font-semibold">
            {user.name}
            {staff && <Badge variant="info">{ROLE_LABELS[user.role]}</Badge>}
          </span>
          <span className="block truncate text-sm text-muted-foreground">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className={ITEM}>
          <Link href={PROFILE_PAGE_LINK}>
            <User aria-hidden="true" />
            Profile
          </Link>
        </DropdownMenuItem>
        {staff && (
          <DropdownMenuItem asChild className={ITEM}>
            <Link href={ADMIN_PAGE_LINK}>
              <LayoutDashboard aria-hidden="true" />
              Admin
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem className={ITEM} onSelect={() => void signOut()}>
          <LogOut aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default AccountMenu
