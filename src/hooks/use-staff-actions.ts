'use client'

import { ADMIN_DASHBOARD_QUERY_KEY } from '@/hooks/use-admin-dashboard'
import { STAFF_QUERY_KEY } from '@/hooks/use-staff-page'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import { LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

type InviteBody = components['schemas']['CreateStaffInviteDto']
type StaffChange = components['schemas']['UpdateStaffDto']

/** Every lead list, the newest leads and the dashboard: a role change or deactivation may unassign leads (API M2-10). */
const LEADS_KEY = ['admin', 'leads'] as const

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
  const client = useQueryClient()
  const invite = useMutation({
    mutationFn: (body: InviteBody) => apiRequest(() => sessionApiClient.POST('/api/v1/admin/staff/invites', { body })),
    onSuccess: () => refreshStaff(client),
  })
  useSignInOn(invite.error)
  return invite
}

/**
 * Changes a role or deactivates or reactivates a person (spec M2-06 AC-8, AC-9). The staff lists, counts and options
 * are asked again; after a role change or a deactivation the leads and the dashboard too. A 404 refreshes as well.
 */
export function useUpdateStaff(id: string) {
  const client = useQueryClient()
  const update = useMutation({
    mutationFn: (body: StaffChange) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/staff/{id}', { params: { path: { id } }, body })),
    onSuccess: (_member, body) => {
      void refreshStaff(client)
      if (body.role !== undefined || body.isActive === false) {
        for (const queryKey of [LEADS_KEY, ADMIN_DASHBOARD_QUERY_KEY]) void client.invalidateQueries({ queryKey })
      }
    },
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
    mutationFn: () =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/staff/invites/{id}', { params: { path: { id } } })),
    onSuccess: () => refreshStaff(client),
    onError: (error) => {
      if (error instanceof ApiError && error.status === 404) void refreshStaff(client)
    },
  })
  useSignInOn(cancel.error)
  return cancel
}
