import AuthFrame from '@/app/(auth)/_components/AuthFrame'
import AdminShell from '@/app/_components/layout/AdminShell'
import { Toaster } from '@/app/_components/ui/sonner'
import { ADMIN_RAIL_COOKIE, isStaff } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'
import { cookies } from 'next/headers'

import CustomerForbidden from './_components/CustomerForbidden'
import StaffForbidden from './_components/StaffForbidden'

export const metadata: Metadata = { title: `No access | ${SITE_NAME}`, robots: { index: false, follow: false } }

/**
 * `/403` (spec M2-03 AC-2, AC-7, AC-9, Q1 B): where `/admin` sends anyone whose role may not open a page. Staff see
 * it in the admin shell, a customer in the sign-in frame; a signed-out visitor goes to `/login`.
 */
const ForbiddenPage = async () => {
  const user = await requireUser()

  if (!isStaff(user.role)) {
    return (
      <>
        <AuthFrame>
          <CustomerForbidden email={user.email} />
        </AuthFrame>
        <Toaster />
      </>
    )
  }

  const railOpen = (await cookies()).get(ADMIN_RAIL_COOKIE)?.value === 'open'
  return (
    <AdminShell user={user} railOpen={railOpen} title="No access">
      <StaffForbidden role={user.role} />
    </AdminShell>
  )
}

export default ForbiddenPage
