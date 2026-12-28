'use client'

import { STAFF_QUERY_KEY } from '@/hooks/use-staff-page'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

type InviteBody = components['schemas']['CreateStaffInviteDto']
type StaffChange = components['schemas']['UpdateStaffDto']

/** The API's message for a 404 or 409, which the dialog shows as it is (spec M2-06 Error behavior). */
export const apiMessageOf = (error: unknown) =>
  error instanceof ApiError && (error.status === 404 || error.status === 409) ? error.message : null

/** Sends a signed-out person to sign in, back to this page with its URL state after. */
function useSignInOn(error: unknown) {
  const router = useRouter()
  const signedOut = error instanceof ApiError && error.isUnauthorized
  useEffect(() => {
    if (signedOut) router.replace(withNext(LOGIN_PAGE_LINK, `${window.location.pathname}${window.location.search}`))
  }, [signedOut, router])
}

const refreshStaff = (client: QueryClient) => client.invalidateQueries({ queryKey: STAFF_QUERY_KEY })

/** Invites a person by email with a staff role (spec M2-06 AC-6, AC-7); the lists and counts are asked again. */
export function useInviteStaff() {
  const invite = useMutation({
    meta: { waitFor: STAFF_QUERY_KEY },
    mutationFn: (body: InviteBody) => apiRequest(() => sessionApiClient.POST('/api/v1/admin/staff/invites', { body })),
  })
  useSignInOn(invite.error)
  return invite
}

/**
 * Changes a role or deactivates or reactivates a person (spec M2-06 AC-8, AC-9). A 404 asks the staff lists again too.
 */
export function useUpdateStaff(id: string) {
  const client = useQueryClient()
  const update = useMutation({
    mutationFn: (body: StaffChange) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/staff/{id}', { params: { path: { id } }, body })),
    onError: (error) => {
      if (error instanceof ApiError && error.status === 404) void refreshStaff(client)
    },
  })
  useSignInOn(update.error)
  return update
}

/** Cancels an outstanding invite (spec M2-06 AC-10); a 404 refreshes the lists too. */
export function useCancelInvite(id: string) {
  const client = useQueryClient()
  const cancel = useMutation({
    meta: { waitFor: STAFF_QUERY_KEY },
    mutationFn: () =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/staff/invites/{id}', { params: { path: { id } } })),
    onError: (error) => {
      if (error instanceof ApiError && error.status === 404) void refreshStaff(client)
    },
  })
  useSignInOn(cancel.error)
  return cancel
}
