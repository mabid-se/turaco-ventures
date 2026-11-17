import AcceptInvite from '@/app/(auth)/accept-invite/_components/AcceptInvite'
import { type AuthPageProps, authPageMetadata, searchParam } from '@/lib/auth'

export const metadata = authPageMetadata('Join the Turaco team')

/** `/accept-invite?token=...` (spec M2-01 AC-8): the link in a staff invite email. */
const AcceptInvitePage = async ({ searchParams }: AuthPageProps) => (
  <AcceptInvite token={searchParam((await searchParams).token)} />
)

export default AcceptInvitePage
