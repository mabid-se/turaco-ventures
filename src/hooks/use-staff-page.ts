'use client'

import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import { LOGIN_PAGE_LINK, STAFF_PAGE_LINK, withNext } from '@/lib/auth'
import {
  invitesListQuery,
  parseStaffPage,
  staffListQuery,
  staffPageSearch,
  type StaffPageState,
  teamLine,
} from '@/lib/staff'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

/** Every staff query starts with this key, so one invalidation refreshes the lists, counts and options. */
export const STAFF_QUERY_KEY = ['admin', 'staff'] as const

type Paged<Row> = { data: Row[]; meta: { page: number; pageSize: number; total: number } }

/** A list query as the page reads it: loading, failed, or ready with the rows and the API's total. */
function listOf<Row>(query: { data?: Paged<Row>; isError: boolean; isPlaceholderData: boolean }) {
  if (query.isError) return { status: 'error' as const }
  if (!query.data) return { status: 'loading' as const }
  const { data, meta } = query.data
  return {
    status: 'ready' as const,
    rows: data,
    total: meta.total,
    pageCount: Math.max(1, Math.ceil(meta.total / meta.pageSize)),
    isPaging: query.isPlaceholderData,
  }
}

export type StaffPageList<Row> = ReturnType<typeof listOf<Row>>

/**
 * The staff page (spec M2-06 AC-2 to AC-5, AC-11): the tab, search, filters and page live in the URL; one `listStaff`
 * and one `listStaffInvites` request per state, plus the header's two counts, which ignore the filters (Q2 A). A
 * change adds a history entry (Back shows the earlier list); typing in the search replaces it.
 */
export function useStaffPage(initial: StaffPageState) {
  const router = useRouter()
  const [state, setState] = useState(initial)

  useEffect(() => {
    const restore = () => setState(parseStaffPage(new URLSearchParams(window.location.search)))
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  const update = (next: StaffPageState, how: 'push' | 'replace' = 'push') => {
    setState(next)
    const url = `${window.location.pathname}${staffPageSearch(next)}`
    if (how === 'push') window.history.pushState(null, '', url)
    else window.history.replaceState(null, '', url)
  }

  const staffQuery = staffListQuery(state)
  const staff = useQuery({
    queryKey: [...STAFF_QUERY_KEY, 'list', staffQuery],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/staff', { params: { query: staffQuery } })),
    placeholderData: keepPreviousData,
  })
  const invitesQuery = invitesListQuery(state)
  const invites = useQuery({
    queryKey: [...STAFF_QUERY_KEY, 'invites', invitesQuery],
    queryFn: () =>
      apiRequest(() => sessionApiClient.GET('/api/v1/admin/staff/invites', { params: { query: invitesQuery } })),
    placeholderData: keepPreviousData,
  })
  const people = useQuery({
    queryKey: [...STAFF_QUERY_KEY, 'count'],
    queryFn: () =>
      apiRequest(() => sessionApiClient.GET('/api/v1/admin/staff', { params: { query: { page: 1, pageSize: 1 } } })),
    select: (answer) => answer.meta.total,
  })
  const pending = useQuery({
    queryKey: [...STAFF_QUERY_KEY, 'invites', 'pending'],
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/staff/invites', {
          params: { query: { status: 'pending', page: 1, pageSize: 1 } },
        }),
      ),
    select: (answer) => answer.meta.total,
  })

  const signedOut = [staff, invites, people, pending].some(
    (query) => query.error instanceof ApiError && query.error.isUnauthorized,
  )
  const here = `${STAFF_PAGE_LINK}${staffPageSearch(state)}`
  useEffect(() => {
    if (signedOut) router.replace(withNext(LOGIN_PAGE_LINK, here))
  }, [signedOut, router, here])

  const team =
    people.data === undefined || pending.data === undefined
      ? null
      : { count: people.data, line: teamLine(people.data, pending.data) }
  return {
    state,
    update,
    staff: listOf(staff),
    invites: listOf(invites),
    team,
    retryStaff: () => void staff.refetch(),
    retryInvites: () => void invites.refetch(),
  }
}
