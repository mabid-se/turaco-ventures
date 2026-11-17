'use client'

import ResultCard from '@/app/(auth)/_components/ResultCard'
import { Button } from '@/app/_components/ui/button'
import { useVerifyCountdown } from '@/hooks/use-verify-countdown'
import { LOGIN_PAGE_LINK, readRememberedEmail, withNext } from '@/lib/auth'
import { CircleCheck, Clock, Pause } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSyncExternalStore } from 'react'

const SECONDS = 5
const STOPPED = 'Countdown stopped. Sign in when you are ready.'
const noSubscription = () => () => {}

/**
 * "Your email is verified" with the countdown to sign-in (spec M2-01 AC-5, AC-6; M2-08 Q5 B). The line is announced
 * once (the live region holds a fixed text; the ticking number is hidden from screen readers), and with reduced
 * motion the number and the bar stay still.
 */
const VerifiedCard = ({ next }: { next: string | null }) => {
  const router = useRouter()
  const loginLink = withNext(LOGIN_PAGE_LINK, next)
  const { secondsLeft, isStopped, stop } = useVerifyCountdown({ enabled: true, onDone: () => router.push(loginLink) })
  // The email from the register page in this browser (Q1); unknown on the server, so read after hydration.
  const email = useSyncExternalStore(noSubscription, readRememberedEmail, () => null)
  const elapsed = SECONDS - secondsLeft
  const signInWith = email ? `${email} and your password` : 'your email and password'
  const announcement = isStopped ? STOPPED : `Taking you to sign in in ${SECONDS} seconds`

  return (
    <ResultCard tone="success" icon={CircleCheck} title="Your email is verified" level="h1" takeFocus={false}>
      <p className="mt-3 text-muted-foreground">Thank you. Sign in with {signInWith}.</p>
      <div className="mt-5 rounded-xl border p-4">
        <p role="status" className="sr-only">
          {announcement}
        </p>
        {isStopped && (
          <p aria-hidden="true" className="flex items-center gap-2 text-sm text-muted-foreground">
            <Pause className="size-4 shrink-0" />
            {STOPPED}
          </p>
        )}
        {!isStopped && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <p aria-hidden="true" className="flex items-center gap-2 text-sm font-semibold">
                <Clock className="size-4 shrink-0" />
                Taking you to sign in in <span className="motion-reduce:hidden">{secondsLeft}</span>
                <span className="hidden motion-reduce:inline">{SECONDS}</span> seconds
              </p>
              <Button type="button" variant="outline" onClick={stop}>
                Stay on this page
              </Button>
            </div>
            <div aria-hidden="true" className="mt-3 grid grid-cols-5 gap-1">
              {Array.from({ length: SECONDS }, (_, step) => (
                <span
                  key={step}
                  data-done={step < elapsed}
                  className="h-1.5 rounded-full bg-muted transition-colors data-[done=true]:bg-primary motion-reduce:data-[done=true]:bg-muted"
                />
              ))}
            </div>
          </>
        )}
      </div>
      <Button asChild size="lg" className="mt-6 w-full">
        <Link href={loginLink}>Sign in now</Link>
      </Button>
    </ResultCard>
  )
}

export default VerifiedCard
