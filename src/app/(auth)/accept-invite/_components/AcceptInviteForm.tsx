'use client'

import FailureAlert, { TOO_MANY } from '@/app/(auth)/_components/FailureAlert'
import SubmitButton from '@/app/(auth)/_components/SubmitButton'
import { AlreadyJoined, InvalidInvite, InviteReady } from '@/app/(auth)/accept-invite/_components/InviteCards'
import FormAlert from '@/app/_components/shared/FormAlert'
import PasswordField from '@/app/_components/shared/form/PasswordField'
import TextField from '@/app/_components/shared/form/TextField'
import { Badge } from '@/app/_components/ui/badge'
import { useAcceptInvite } from '@/hooks/use-staff-invite'
import type { components } from '@/lib/api/generated/schema'
import { ROLE_LABELS } from '@/lib/auth'
import { formatDate } from '@/lib/format/formatDate'

type Invite = components['schemas']['PublicStaffInviteResponseDto']

/** Join the team from an invite (spec M2-01 AC-8, mockup m2-06): the role comes from the invite, never the form. */
const AcceptInviteForm = ({ token, invite }: { token: string; invite: Invite }) => {
  const accept = useAcceptInvite(token, invite.email)
  const { errors } = accept.form.formState

  if (accept.isReady) return <InviteReady email={invite.email} />
  if (accept.failure === 'not-found') return <InvalidInvite />

  return (
    <>
      <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Staff invite</p>
      <h1 className="mt-2 text-h2">Join the Turaco team</h1>
      <p className="mt-2 text-muted-foreground">Choose your name and a password to create your staff account.</p>
      <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Badge variant="info">{ROLE_LABELS[invite.role]}</Badge>
        This invite expires on {formatDate(invite.expiresAt)}.
      </p>
      <form noValidate onSubmit={accept.submit} className="mt-6">
        {Object.keys(errors).length > 0 && <FormAlert className="mb-5">Please check the marked fields.</FormAlert>}
        <FailureAlert failure={accept.failure} tooMany={TOO_MANY.invite} onTryAgain={accept.tryAgain} />
        <div className="grid gap-5">
          <TextField
            label="Email"
            value={invite.email}
            readOnly
            description="The invite is for this email. You sign in with it."
          />
          <TextField
            label="Your name"
            autoComplete="name"
            required
            error={errors.name?.message}
            {...accept.form.register('name')}
          />
          <PasswordField
            label="Password"
            autoComplete="new-password"
            description="8 to 128 characters."
            required
            error={errors.password?.message}
            {...accept.form.register('password')}
          />
        </div>
        <div className="mt-6">
          <SubmitButton isBusy={accept.isBusy} label="Create my account" busyLabel="Creating your account…" />
        </div>
      </form>
      <AlreadyJoined />
    </>
  )
}

export default AcceptInviteForm
