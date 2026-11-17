import ResendLink from '@/app/(auth)/_components/ResendLink'
import ResultCard from '@/app/(auth)/_components/ResultCard'
import { Button } from '@/app/_components/ui/button'
import { FORGOT_PASSWORD_PAGE_LINK, LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { Clock, MailCheck } from 'lucide-react'
import Link from 'next/link'

const LINK = 'font-semibold text-foreground underline underline-offset-4'

/**
 * "Check your email" in place of the register form (spec M2-01 AC-4). With email verification on, the API answers a
 * sign-up for an existing email the same way, so the card also points to sign-in and a password reset (Q5).
 */
const CheckEmail = ({ email, next }: { email: string; next: string | null }) => (
  <ResultCard tone="success" icon={MailCheck} title="Check your email">
    <p className="mt-3 text-muted-foreground">
      We sent a link to <strong className="font-semibold text-foreground">{email}</strong>. Open it to verify your
      email, then sign in.
    </p>
    <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
      <Clock className="size-4 shrink-0" aria-hidden="true" />
      The link works for one hour.
    </p>
    <div className="mt-5 rounded-xl border p-4 text-sm">
      <p className="text-muted-foreground">Nothing yet? Check your spam folder, or send the link again.</p>
      <ResendLink email={email} next={next} />
    </div>
    <p className="mt-5 text-sm text-muted-foreground">
      Already have an account?{' '}
      <Link href={withNext(LOGIN_PAGE_LINK, next)} className={LINK}>
        Sign in
      </Link>{' '}
      or{' '}
      <Link href={FORGOT_PASSWORD_PAGE_LINK} className={LINK}>
        reset your password
      </Link>
      .
    </p>
    <Button asChild size="lg" className="mt-6 w-full">
      <Link href={withNext(LOGIN_PAGE_LINK, next)}>Sign in</Link>
    </Button>
  </ResultCard>
)

export default CheckEmail
