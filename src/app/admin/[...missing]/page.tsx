import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

// The admin layout already keeps every /admin page out of search (spec M2-03 AC-9).
export const metadata: Metadata = { title: `Page not found | ${SITE_NAME}` }

/**
 * Any `/admin` address no admin page matches (spec M7-04 AC-3). The admin layout checks the role first (a signed-out
 * visitor goes to /login), then `notFound()` shows `admin/not-found.tsx` inside the admin shell.
 */
const MissingAdminPage = () => notFound()

export default MissingAdminPage
