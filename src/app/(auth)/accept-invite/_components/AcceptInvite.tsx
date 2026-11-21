'use client'

import FailureAlert, { TOO_MANY } from '@/app/(auth)/_components/FailureAlert'
import AcceptInviteForm from '@/app/(auth)/accept-invite/_components/AcceptInviteForm'
import {
  CheckingInvite,
  ExpiredInvite,
  InvalidInvite,
  type SignedInAs,
  SignedInInvite,
} from '@/app/(auth)/accept-invite/_components/InviteCards'
import { useSignOut } from '@/hooks/use-sign-out'
import { useStaffInvite } from '@/hooks/use-staff-invite'
import { failureOf } from '@/lib/auth'
import { useState } from 'react'

const InviteFromLink = ({ token }: { token: string }) => {
  const invite = useStaffInvite(token)

  if (invite.isPending) return <CheckingInvite />
  if (invite.isError) {
    const failure = failureOf(invite.error)
    if (failure === 'not-found') return <InvalidInvite />
    return (
      <>
        <h1 className="mb-5 text-h2">Join the Turaco team</h1>
        <FailureAlert failure={failure} tooMany={TOO_MANY.invite} onTryAgain={() => void invite.refetch()} />
      </>
    )
  }
  if (invite.data.expired) return <ExpiredInvite email={invite.data.email} expiresAt={invite.data.expiresAt} />
  return <AcceptInviteForm token={token} invite={invite.data} />
}

type AcceptInviteProps = { token: string | null; signedIn?: SignedInAs | null }

/**
 * `/accept-invite?token=...` from the invite email (spec M2-01 AC-8): checking, form, expired or invalid. Signed in,
 * it asks the person to sign out first; once they have, the invite shows at once (spec M2-01c AC-5, AC-6).
 */
const AcceptInvite = ({ token, signedIn }: AcceptInviteProps) => {
  const { signOut } = useSignOut()
  const [signedOut, setSignedOut] = useState(false)

  if (signedIn && !signedOut) {
    return <SignedInInvite {...signedIn} onSignOut={() => void signOut().then(setSignedOut)} />
  }
  if (!token) return <InvalidInvite />
  return <InviteFromLink token={token} />
}

export default AcceptInvite
