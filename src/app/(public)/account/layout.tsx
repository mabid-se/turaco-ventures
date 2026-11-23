import { requireUser } from '@/lib/auth/signed-in'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

// Account pages stay out of search (spec M2-03 AC-9).
export const metadata: Metadata = { robots: { index: false, follow: false } }

/**
 * Every `/account` page (spec M2-03 AC-1, AC-8): any signed-in person, customer or staff, inside the public site
 * frame; signed out goes to `/login` with the page as `next`. No role is checked.
 */
const AccountLayout = async ({ children }: { children: ReactNode }) => {
  await requireUser()
  return children
}

export default AccountLayout
