import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

// The account layout already keeps every /account page out of search.
export const metadata: Metadata = { title: `Page not found | ${SITE_NAME}` }

/**
 * Any `/account` address no account page matches. Without this page Next sends its 404 page built once, which has no
 * code for the strict script rule, so nothing on it would work (spec M9-08 AC-1).
 */
const MissingAccountPage = () => notFound()

export default MissingAccountPage
