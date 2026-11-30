import { FADE_IN } from '@/app/(public)/account/profile/_components/DetailsForm'
import { FacebookIcon, GoogleIcon } from '@/app/_components/shared/icons/BrandIcons'
import { Badge } from '@/app/_components/ui/badge'
import type { components } from '@/lib/api/generated/schema'
import { isStaff } from '@/lib/auth'
import { formatDate, formatDateTime } from '@/lib/format/formatDate'
import { Check, CircleCheck, KeyRound } from 'lucide-react'

type Me = components['schemas']['MeResponseDto']

/** The three sign-in methods, always listed in this order (API M2-14 AC-8). */
const METHODS = [
  { id: 'email', name: 'Email and password', Icon: KeyRound },
  { id: 'google', name: 'Google', Icon: GoogleIcon },
  { id: 'facebook', name: 'Facebook', Icon: FacebookIcon },
] as const

const SINCE_LABEL = { true: 'On the team since', false: 'Customer since' } as const

const LABEL = 'text-sm text-muted-foreground'
const VALUE = 'mt-1 font-semibold'

const MethodStatus = ({ isConnected }: { isConnected: boolean }) => {
  if (!isConnected) return <Badge variant="outline">Not connected</Badge>
  return (
    <Badge variant="success">
      <Check aria-hidden="true" />
      Connected
    </Badge>
  )
}

/**
 * The read-only Account card (spec M2-07 AC-7; mockup m2-12): the email with "Verified", since when, the last
 * sign-in and each sign-in method, connected or not.
 */
const AccountCard = ({ user }: { user: Me }) => {
  const lastSignIn = user.lastSignInAt ? formatDateTime(user.lastSignInAt) : 'Not yet'
  return (
    <section
      aria-labelledby="account-title"
      className={`rounded-2xl border bg-card text-card-foreground shadow-md ${FADE_IN}`}
    >
      <div className="border-b px-5 py-4 sm:px-6">
        <h2 id="account-title" className="font-sans text-lg font-semibold">
          Account
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">These cannot be changed here.</p>
      </div>
      <dl className="grid gap-4 p-5 sm:p-6">
        <div>
          <dt className={LABEL}>Email</dt>
          <dd className={`${VALUE} flex flex-wrap items-center gap-2`}>
            <span className="break-all">{user.email}</span>
            {user.emailVerified && (
              <Badge variant="success">
                <CircleCheck aria-hidden="true" />
                Verified
              </Badge>
            )}
          </dd>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <dt className={LABEL}>{SINCE_LABEL[`${isStaff(user.role)}`]}</dt>
            <dd className={VALUE}>{formatDate(user.createdAt)}</dd>
          </div>
          <div>
            <dt className={LABEL}>Last signed in</dt>
            <dd className={VALUE}>{lastSignIn}</dd>
          </div>
        </div>
        <div>
          <dt id="sign-in-methods" className={LABEL}>
            Sign-in methods
          </dt>
          <dd className="mt-2">
            <ul aria-labelledby="sign-in-methods" className="grid divide-y rounded-xl border">
              {METHODS.map(({ id, name, Icon }) => (
                <li key={id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {name}
                  </span>
                  <MethodStatus isConnected={user.signInMethods.includes(id)} />
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
    </section>
  )
}

export default AccountCard
