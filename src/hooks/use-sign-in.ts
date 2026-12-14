'use client'

import { forgetRememberedEmail, landingPath, readRememberedEmail, safeNextPath } from '@/lib/auth'
import { emailRule } from '@/lib/auth/rules'
import { authClient } from '@/lib/auth-client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { type BaseSyntheticEvent, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { useAuthSubmit } from './use-auth-submit'
import { fetchMe, ME_QUERY_KEY } from './use-me'

export const signInSchema = z.object({
  email: emailRule('Enter your email, for example name@example.com'),
  password: z.string().min(1, 'Enter your password'),
  rememberMe: z.boolean(),
})

export type SignInValues = z.infer<typeof signInSchema>

/**
 * The login form (spec M2-01 AC-2, AC-3): field checks first, one request at a time, then the user from `GET /me`
 * decides the landing page (a safe `next`, `/admin` for staff, home for customers).
 */
export function useSignIn(next: string | null) {
  const queryClient = useQueryClient()
  const router = useRouter()
  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
  })

  // The email from register or an invite (Q1), read after mount so the server and browser render the same form.
  useEffect(() => {
    const remembered = readRememberedEmail()
    if (!remembered) return
    form.setValue('email', remembered)
    forgetRememberedEmail()
  }, [form])

  const submit = useAuthSubmit<SignInValues>({
    request: (values) => authClient.signIn.email(values),
    onSuccess: async () => {
      const me = await queryClient
        .fetchQuery({ queryKey: ME_QUERY_KEY, queryFn: fetchMe, staleTime: 0 })
        .catch(() => null)
      // Replace, so Back does not return to the sign-in form (spec M2-01c AC-7).
      router.replace(me ? landingPath(me.role, next) : (safeNextPath(next) ?? '/'))
      router.refresh()
    },
    onFailure: (failure) => {
      if (failure !== 'invalid-credentials') return
      form.resetField('password')
      form.setFocus('password')
    },
  })

  return {
    form,
    ...submit,
    // handleSubmit runs on the submit event, not while rendering.
    submit: (event?: BaseSyntheticEvent) => form.handleSubmit(submit.run)(event),
  }
}
