'use client'

import { Button } from '@/app/_components/ui/button'
import { useSignOut } from '@/hooks/use-sign-out'
import { LOGIN_PAGE_LINK } from '@/lib/auth'
import { HOME_PAGE_LINK } from '@/lib/constants'
import Link from 'next/link'
import { useState } from 'react'

/**
 * The 403 message for a signed-in customer, in the sign-in frame (spec M2-03 UI states, m2-08 customer frame).
 * "Sign in with another account" signs out, then opens `/login`; a failed sign-out keeps them here with a toast.
 */
const CustomerForbidden = ({ email }: { email: string }) => {
  const { signOut } = useSignOut()
  const [isBusy, setIsBusy] = useState(false)

  const switchAccount = async () => {
    setIsBusy(true)
    const done = await signOut(LOGIN_PAGE_LINK)
    if (!done) setIsBusy(false)
  }

  return (
    <div className="w-full max-w-md rounded-2xl border bg-card p-6 text-center text-card-foreground shadow-lg sm:p-8">
      <p className="text-xs font-semibold tracking-eyebrow text-muted-foreground uppercase">Error 403</p>
      <h1 className="mt-2 text-h2">You do not have access to this page</h1>
      <p className="mt-3 text-muted-foreground">
        You are signed in as <strong className="font-semibold break-all text-foreground">{email}</strong>, a customer
        account. This page is for the Turaco team.
      </p>
      <div className="mt-6 grid gap-2">
        <Button asChild size="lg">
          <Link href={HOME_PAGE_LINK}>Go to the home page</Link>
        </Button>
        <Button type="button" variant="outline" size="lg" disabled={isBusy} onClick={() => void switchAccount()}>
          Sign in with another account
        </Button>
      </div>
    </div>
  )
}

export default CustomerForbidden
