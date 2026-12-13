'use client'

import { rememberEmail, VERIFY_EMAIL_PAGE_LINK, withNext } from '@/lib/auth'
import { emailRule, nameRule, newPasswordRule } from '@/lib/auth/rules'
import { authClient } from '@/lib/auth-client'
import { zodResolver } from '@hookform/resolvers/zod'
import { type BaseSyntheticEvent, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { useAuthSubmit } from './use-auth-submit'

export const signUpSchema = z.object({ name: nameRule, email: emailRule(), password: newPasswordRule() })

export type SignUpValues = z.infer<typeof signUpSchema>

/**
 * The register form (spec M2-01 AC-4): name, email and password only (M2-08 Q3). The verification link returns to
 * `/verify-email` with a safe `next`; the email is remembered in this browser for the verify page (Q1).
 */
export function useSignUp(next: string | null) {
  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '' },
  })
  const [sentTo, setSentTo] = useState<string | null>(null)
  const submit = useAuthSubmit<SignUpValues>({
    request: (values) => authClient.signUp.email({ ...values, callbackURL: withNext(VERIFY_EMAIL_PAGE_LINK, next) }),
    onSuccess: ({ email }) => {
      rememberEmail(email)
      setSentTo(email)
    },
  })

  return {
    form,
    sentTo,
    ...submit,
    submit: (event?: BaseSyntheticEvent) => form.handleSubmit(submit.run)(event),
  }
}
