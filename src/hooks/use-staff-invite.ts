'use client'

import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import { rememberEmail } from '@/lib/auth'
import { nameRule } from '@/lib/auth/rules'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { type BaseSyntheticEvent, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { useAuthSubmit } from './use-auth-submit'

const PASSWORD_LENGTH = 'Use 8 to 128 characters'

export const acceptInviteSchema = z.object({
  name: nameRule,
  password: z.string().min(8, PASSWORD_LENGTH).max(128, PASSWORD_LENGTH),
})

export type AcceptInviteValues = z.infer<typeof acceptInviteSchema>

/** The invite behind the link: email, role, expiry and whether it expired (spec M2-01 AC-8). */
export function useStaffInvite(token: string) {
  return useQuery({
    queryKey: ['staff-invite', token],
    queryFn: () =>
      apiRequest(() => sessionApiClient.GET('/api/v1/public/staff-invites/{token}', { params: { path: { token } } })),
  })
}

/**
 * "Create my account" for an invite (spec M2-01 AC-8): name and password, sent once. The API's field errors go under
 * their fields; on success the email is remembered for the login form (Q1), because the API does not sign in.
 */
export function useAcceptInvite(token: string, email: string) {
  const form = useForm<AcceptInviteValues>({
    resolver: zodResolver(acceptInviteSchema),
    defaultValues: { name: '', password: '' },
  })
  const [isReady, setReady] = useState(false)
  const submit = useAuthSubmit<AcceptInviteValues>({
    request: async (body) => {
      await apiRequest(() =>
        sessionApiClient.POST('/api/v1/public/staff-invites/{token}/accept', { params: { path: { token } }, body }),
      )
      return {}
    },
    onSuccess: () => {
      rememberEmail(email)
      setReady(true)
    },
    onFailure: (failure, error) => {
      if (failure !== 'invalid-fields' || !(error instanceof ApiError)) return
      const fields = ['name', 'password'] as const
      fields.forEach((field) => {
        const message = error.fieldErrors[field]
        if (message) form.setError(field, { message })
      })
    },
  })

  return {
    form,
    isReady,
    ...submit,
    submit: (event?: BaseSyntheticEvent) => form.handleSubmit(submit.run)(event),
  }
}
