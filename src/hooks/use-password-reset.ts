'use client'

import { failureOf, RESET_PASSWORD_PAGE_LINK } from '@/lib/auth'
import { emailRule, newPasswordRule } from '@/lib/auth/rules'
import { authClient } from '@/lib/auth-client'
import { zodResolver } from '@hookform/resolvers/zod'
import { type BaseSyntheticEvent, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { useAuthSubmit } from './use-auth-submit'

const forgotSchema = z.object({ email: emailRule() })
const resetSchema = z.object({ newPassword: newPasswordRule() })

/**
 * "Forgot your password?" (spec M2-01 AC-7). The sent text is the same for any address, so only "too many" and
 * "server unreachable" keep the form; any other answer counts as sent.
 */
export function useForgotPassword() {
  const form = useForm({ resolver: zodResolver(forgotSchema), defaultValues: { email: '' } })
  const [isSent, setSent] = useState(false)
  const submit = useAuthSubmit<z.infer<typeof forgotSchema>>({
    request: async ({ email }) => {
      const { error } = await authClient.requestPasswordReset({ email, redirectTo: RESET_PASSWORD_PAGE_LINK })
      const kind = error && failureOf(error)
      return { error: kind === 'rate-limited' || kind === 'unreachable' ? error : null }
    },
    onSuccess: () => setSent(true),
  })

  return {
    form,
    isSent,
    ...submit,
    submit: (event?: BaseSyntheticEvent) => form.handleSubmit(submit.run)(event),
  }
}

/** "Choose a new password" from the reset link (spec M2-01 AC-7). A refused token shows the expired card. */
export function useResetPassword(token: string) {
  const form = useForm({ resolver: zodResolver(resetSchema), defaultValues: { newPassword: '' } })
  const [isChanged, setChanged] = useState(false)
  const submit = useAuthSubmit<z.infer<typeof resetSchema>>({
    request: ({ newPassword }) => authClient.resetPassword({ newPassword, token }),
    onSuccess: () => setChanged(true),
  })

  return {
    form,
    isChanged,
    isExpired: submit.failure === 'invalid-token',
    ...submit,
    submit: (event?: BaseSyntheticEvent) => form.handleSubmit(submit.run)(event),
  }
}
