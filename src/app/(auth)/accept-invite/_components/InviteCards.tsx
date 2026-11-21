import ResultCard from '@/app/(auth)/_components/ResultCard'
import { Button } from '@/app/_components/ui/button'
import { LOGIN_PAGE_LINK } from '@/lib/auth'
import { HOME_PAGE_LINK } from '@/lib/constants'
import { formatDate } from '@/lib/format/formatDate'
import { CircleCheck, LoaderCircle, TriangleAlert, UserRound } from 'lucide-react'
import Link from 'next/link'

const LINK = 'inline-flex min-h-11 items-center font-semibold text-foreground underline underline-offset-4'

/** "Already joined? Sign in" under the invite form and the invalid card. */
export const AlreadyJoined = () => (
  <p className="mt-6 text-center text-sm text-muted-foreground">
    Already joined?{' '}
    <Link href={LOGIN_PAGE_LINK} className={LINK}>
      Sign in
    </Link>
  </p>
)

/** While `getPublicStaffInvite` loads (spec M2-01 AC-8). */
export const CheckingInvite = () => (
  <div role="status" className="flex items-center gap-3">
    <LoaderCircle className="size-6 animate-spin text-muted-foreground motion-reduce:animate-none" aria-hidden="true" />
    <h1 className="text-h2">Checking your invite…</h1>
  </div>
)

/** `expired: true` (spec M2-01 AC-8). */
export const ExpiredInvite = ({ email, expiresAt }: { email: string; expiresAt: string }) => (
  <ResultCard tone="warning" icon={TriangleAlert} title="This invite has expired" level="h1" takeFocus={false}>
    <p className="mt-3 text-muted-foreground">
      The invite for {email} ended on {formatDate(expiresAt)}. Ask the Turaco admin for a new invite.
    </p>
    <Button asChild variant="outline" size="lg" className="mt-6 w-full">
      <Link href={HOME_PAGE_LINK}>Go to the website</Link>
    </Button>
  </ResultCard>
)

/** No token, or the API does not know it (404): cancelled, used or cut short (spec M2-01 AC-8). */
export const InvalidInvite = () => (
  <ResultCard tone="warning" icon={TriangleAlert} title="This invite link is not valid" level="h1" takeFocus={false}>
    <p className="mt-3 text-muted-foreground">
      It may have been cancelled or used already. Open the whole link from your invite email, or ask the Turaco admin
      for a new invite.
    </p>
    <AlreadyJoined />
  </ResultCard>
)

/** After `acceptStaffInvite` answers 201; the API does not sign the person in (spec M2-01 AC-8). */
export const InviteReady = ({ email }: { email: string }) => (
  <ResultCard tone="success" icon={CircleCheck} title="Your account is ready">
    <p className="mt-3 text-muted-foreground">Sign in with {email} and the password you just chose.</p>
    <Button asChild size="lg" className="mt-6 w-full">
      <Link href={LOGIN_PAGE_LINK}>Sign in</Link>
    </Button>
  </ResultCard>
)

/** The signed-in person the server found, and where "Continue" takes them (spec M2-01c AC-5). */
export type SignedInAs = { name: string; email: string; landing: string }

/** Opened while signed in (spec M2-01c AC-5, Q1): sign out first, so the invite stays usable. */
export const SignedInInvite = ({ name, email, landing, onSignOut }: SignedInAs & { onSignOut: () => void }) => (
  <ResultCard tone="info" icon={UserRound} title="Join the Turaco team" level="h1" takeFocus={false}>
    <p className="mt-3 text-muted-foreground">
      You are signed in as {name} ({email}). Sign out to accept this invite.
    </p>
    <Button size="lg" className="mt-6 w-full" onClick={onSignOut}>
      Sign out
    </Button>
    <Button asChild variant="outline" size="lg" className="mt-3 w-full">
      <Link href={landing}>Continue as {name}</Link>
    </Button>
  </ResultCard>
)
