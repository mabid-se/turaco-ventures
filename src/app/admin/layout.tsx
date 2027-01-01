import AdminShell from '@/app/_components/layout/AdminShell'
import { GalleryPickerProvider } from '@/app/admin/_components/GalleryPicker/PickerHost'
import { ADMIN_RAIL_COOKIE } from '@/lib/auth'
import { requireUser } from '@/lib/auth/signed-in'
import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import type { ReactNode } from 'react'

// Staff pages stay out of search (spec M2-03 AC-9) and link the installable staff app (spec M6-07 AC-2): no other
// page links it, so customers are never offered it.
export const metadata: Metadata = { robots: { index: false, follow: false }, manifest: '/staff.webmanifest' }

/**
 * Every `/admin` page (spec M2-03 AC-1 to AC-3): signed out goes to `/login`, a customer to `/403`, and staff get the
 * admin shell. Pages limited to fewer roles call `requireUser(<area>)` themselves (AC-7).
 */
const AdminLayout = async ({ children }: { children: ReactNode }) => {
  const user = await requireUser('dashboard')
  const railOpen = (await cookies()).get(ADMIN_RAIL_COOKIE)?.value === 'open'
  return (
    <AdminShell user={user} railOpen={railOpen}>
      <GalleryPickerProvider role={user.role}>{children}</GalleryPickerProvider>
    </AdminShell>
  )
}

export default AdminLayout
