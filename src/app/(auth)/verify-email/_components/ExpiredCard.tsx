'use client'

import FailureAlert, { TOO_MANY } from '@/app/(auth)/_components/FailureAlert'
import ResultCard from '@/app/(auth)/_components/ResultCard'
import SubmitButton from '@/app/(auth)/_components/SubmitButton'
import TextField from '@/app/_components/shared/form/TextField'
import { useResendVerification } from '@/hooks/use-resend-verification'
import { LOGIN_PAGE_LINK, readRememberedEmail, withNext } from '@/lib/auth'
import { emailRule } from '@/lib/auth/rules'
import { zodResolver } from '@hookform/resolvers/zod'
import { Clock, MailCheck, TriangleAlert } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const schema = z.object({ email: emailRule() })

const BackToSignIn = ({ next }: { next: string | null }) => (
  <p className="mt-6 text-center text-sm">
    <Link
      href={withNext(LOGIN_PAGE_LINK, next)}
      className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
    >
      Back to sign in
    </Link>
  </p>
)

/**
 * The verify link failed: expired, wrong or for an unknown user (spec M2-01 AC-5). The person asks for a new link here;
 * this card never moves on by itself.
 */
const ExpiredCard = ({ next }: { next: string | null }) => {
  const resend = useResendVerification(next)
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { email: '' } })
  const [sentTo, setSentTo] = useState<string | null>(null)

  // Prefill the email from the register page in this browser (Q1), after mount so both renders match.
  useEffect(() => {
    const remembered = readRememberedEmail()
    if (remembered) form.setValue('email', remembered)
  }, [form])

  const send = form.handleSubmit(async ({ email }) => {
    if (await resend.send(email)) setSentTo(email)
  })

  if (sentTo) {
    return (
      <ResultCard tone="success" icon={MailCheck} title="Check your email" level="h1">
        <p className="mt-3 text-muted-foreground">
          We sent a new link to <strong className="font-semibold text-foreground">{sentTo}</strong>.
        </p>
        <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="size-4 shrink-0" aria-hidden="true" />
          The link works for one hour.
        </p>
        <BackToSignIn next={next} />
      </ResultCard>
    )
  }

  return (
    <ResultCard tone="warning" icon={TriangleAlert} title="This link has expired" level="h1" takeFocus={false}>
      <p className="mt-3 text-muted-foreground">
        Verification links work for one hour. Enter your email and we will send you a new one.
      </p>
      <form noValidate onSubmit={send} className="mt-6">
        <FailureAlert failure={resend.failure} tooMany={TOO_MANY.attempts} onTryAgain={() => void send()} />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          required
          error={form.formState.errors.email?.message}
          {...form.register('email')}
        />
        <div className="mt-6">
          <SubmitButton isBusy={resend.status === 'sending'} label="Send a new link" busyLabel="Sending…" />
        </div>
      </form>
      <BackToSignIn next={next} />
    </ResultCard>
  )
}

export default ExpiredCard
