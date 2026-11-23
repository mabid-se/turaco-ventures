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
import { LOGIN_PAGE_LINK, PROFILE_PAGE_LINK, ROLE_LABELS } from '@/lib/auth'
import { HOME_PAGE_LINK } from '@/lib/constants'
import { cn, initialsOf } from '@/lib/utils'
import { ExternalLink, LogOut, User } from 'lucide-react'
import Link from 'next/link'

const ITEM = 'min-h-11 cursor-pointer gap-3 rounded-lg px-3 font-semibold'

/**
 * The admin topbar's user menu (spec M2-03 AC-5, m2-07): name with the role badge, email, Profile, View website (on
 * phones, where the topbar hides it) and Sign out, which opens `/login`.
 */
const AdminUserMenu = ({ user }: { user: Me }) => {
  const { signOut } = useSignOut()

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label="Account menu"
          className="rounded-full font-semibold"
        >
          {initialsOf(user.name)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="z-70 w-72 rounded-xl p-2">
        <DropdownMenuLabel className="px-3 py-2 font-normal">
          <span className="flex flex-wrap items-center gap-2 font-semibold">
            {user.name}
            <Badge variant="info">{ROLE_LABELS[user.role]}</Badge>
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
        <DropdownMenuItem asChild className={cn(ITEM, 'sm:hidden')}>
          <Link href={HOME_PAGE_LINK}>
            <ExternalLink aria-hidden="true" />
            View website
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem className={ITEM} onSelect={() => void signOut(LOGIN_PAGE_LINK)}>
          <LogOut aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default AdminUserMenu
