import AcceptInvite from '@/app/(auth)/accept-invite/_components/AcceptInvite'
import { type AuthPageProps, authPageMetadata, landingPath, searchParam } from '@/lib/auth'
import { signedInUser } from '@/lib/auth/signed-in'

export const metadata = authPageMetadata('Join the Turaco team')

/** `/accept-invite?token=...` (spec M2-01 AC-8), the staff invite link; signed in, it asks to sign out (M2-01c AC-5). */
const AcceptInvitePage = async ({ searchParams }: AuthPageProps) => {
  const token = searchParam((await searchParams).token)
  const user = await signedInUser()
  const signedIn = user && { name: user.name, email: user.email, landing: landingPath(user.role, null) }
  return <AcceptInvite token={token} signedIn={signedIn} />
}

export default AcceptInvitePage
