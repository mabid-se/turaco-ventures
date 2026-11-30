import { requireUser } from '@/lib/auth/signed-in'
import { SITE_NAME } from '@/lib/constants'
import type { Metadata } from 'next'

import ProfileView from './_components/ProfileView'

// Noindex comes from the account layout (spec M2-03 AC-9).
export const metadata: Metadata = { title: `Your profile | ${SITE_NAME}` }

/**
 * The profile of any signed-in person, customer or staff (spec M2-07 AC-1, mockup m2-12), in the public site frame.
 * The user is read on the server, so the first render needs no loading state; signed out goes to `/login`.
 */
const ProfilePage = async () => {
  const user = await requireUser()
  return <ProfileView user={user} />
}

export default ProfilePage
