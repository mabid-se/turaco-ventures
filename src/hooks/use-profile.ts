'use client'

import { ME_QUERY_KEY } from '@/hooks/use-me'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { failureOf, LOGIN_PAGE_LINK, PROFILE_PAGE_LINK, withNext } from '@/lib/auth'
import { authClient } from '@/lib/auth-client'
import { pakistanToday } from '@/lib/format/formatCalendarDate'
import {
  passwordSchema,
  profileChanges,
  profileDefaults,
  profileFieldOf,
  profileSchema,
  type PasswordFormValues,
  type ProfileChanges,
  type ProfileFormInput,
} from '@/lib/profile'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'

type Me = components['schemas']['MeResponseDto']

/** What the line next to Save says (spec M2-07 AC-3, AC-4; mockup m2-12 "Details" states). */
export type DetailsStatus = 'unchanged' | 'changed' | 'saving' | 'saved'

/** A signed-out person goes to sign in and comes back to the profile (spec M2-07 Error behavior). */
function useSignInOn(signedOut: boolean) {
  const router = useRouter()
  useEffect(() => {
    if (signedOut) router.replace(withNext(LOGIN_PAGE_LINK, PROFILE_PAGE_LINK))
  }, [signedOut, router])
}

/**
 * The "Your details" form (spec M2-07 AC-3 to AC-6): starts from the saved user, sends only the changed fields once,
 * then takes the API's answer as the new saved values, updates the header's user and refreshes the server data.
 */
export function useProfileForm(user: Me, onSaved: (user: Me) => void) {
  const client = useQueryClient()
  const router = useRouter()
  const [saved, setSaved] = useState(() => profileDefaults(user))
  const [isSavedShown, setSavedShown] = useState(false)
  const form = useForm<ProfileFormInput>({
    resolver: zodResolver(profileSchema(pakistanToday())),
    defaultValues: saved,
  })
  const current = useWatch({ control: form.control }) as ProfileFormInput
  const hasChanges = Object.keys(profileChanges(saved, { ...saved, ...current })).length > 0

  const save = useMutation({
    mutationFn: (body: ProfileChanges) => apiRequest(() => sessionApiClient.PATCH('/api/v1/me', { body })),
    onSuccess: (next) => {
      const values = profileDefaults(next)
      setSaved(values)
      form.reset(values)
      setSavedShown(true)
      client.setQueryData(ME_QUERY_KEY, next)
      onSaved(next)
      router.refresh()
    },
    onError: (error) => {
      if (!(error instanceof ApiError)) return
      for (const [apiField, message] of Object.entries(error.fieldErrors)) {
        const field = profileFieldOf(apiField)
        if (field) form.setError(field, { message })
      }
    },
  })
  useSignInOn(save.error instanceof ApiError && save.error.isUnauthorized)

  const submit = form.handleSubmit((values) => {
    const body = profileChanges(saved, values)
    if (save.isPending || Object.keys(body).length === 0) return
    setSavedShown(false)
    save.mutate(body)
  })
  const failed = save.isError && !(save.error instanceof ApiError && Object.keys(save.error.fieldErrors).length > 0)

  return { form, status: detailsStatus(save.isPending, hasChanges, isSavedShown), isFailed: failed, submit }
}

function detailsStatus(isSaving: boolean, hasChanges: boolean, isSavedShown: boolean): DetailsStatus {
  if (isSaving) return 'saving'
  if (hasChanges) return 'changed'
  return isSavedShown ? 'saved' : 'unchanged'
}

/** What went wrong with "Change password" (spec M2-07 AC-9, Error behavior). */
export type PasswordFailure = 'wrong-password' | 'rate-limited' | 'failed'

const PASSWORD_DEFAULTS: PasswordFormValues = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
  revokeOtherSessions: true,
}

/**
 * "Change password" through Better Auth (spec M2-07 AC-8, AC-9): one request at a time; afterwards the form clears and
 * says whether the other devices were signed out. A wrong current password shows under that field.
 */
export function useChangePassword() {
  const form = useForm<PasswordFormValues>({ resolver: zodResolver(passwordSchema), defaultValues: PASSWORD_DEFAULTS })
  const change = useMutation({
    mutationFn: async ({ currentPassword, newPassword, revokeOtherSessions }: PasswordFormValues) => {
      const { error } = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions })
      if (error) throw error
      return { revokedOthers: revokeOtherSessions }
    },
    onSuccess: () => form.reset(PASSWORD_DEFAULTS),
    onError: (error) => {
      if (codeOf(error) === 'INVALID_PASSWORD')
        form.setError('currentPassword', { message: 'Your current password is not right' })
    },
  })
  useSignInOn(statusOf(change.error) === 401)

  const failure: PasswordFailure | null = change.isError ? passwordFailureOf(change.error) : null
  return {
    form,
    isChanging: change.isPending,
    changed: change.data ?? null,
    failure,
    submit: form.handleSubmit((values) => {
      if (!change.isPending) change.mutate(values)
    }),
  }
}

const codeOf = (error: unknown) =>
  error && typeof error === 'object' && 'code' in error ? (error as { code?: string }).code : undefined
const statusOf = (error: unknown) =>
  error && typeof error === 'object' && 'status' in error ? (error as { status?: number }).status : undefined

function passwordFailureOf(error: unknown): PasswordFailure {
  if (codeOf(error) === 'INVALID_PASSWORD') return 'wrong-password'
  return failureOf(error) === 'rate-limited' ? 'rate-limited' : 'failed'
}
