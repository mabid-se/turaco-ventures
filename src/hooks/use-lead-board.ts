'use client'

import { ADMIN_DASHBOARD_QUERY_KEY, NEWEST_LEADS_QUERY_KEY } from '@/hooks/use-admin-dashboard'
import { leadDetailQueryKey } from '@/hooks/use-lead-detail'
import { LEADS_LIST_QUERY_KEY } from '@/hooks/use-lead-inbox'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import { LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import { boardColumnQuery, boardStatuses, type LeadInboxState, leadListQuery } from '@/lib/lead-inbox'
import type { LeadListItem, LeadStatus } from '@/lib/leads'
import type { DragEndEvent } from '@dnd-kit/core'
import { useMutation, useMutationState, useQueries, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

export type BoardColumn = {
  status: LeadStatus
  state: 'loading' | 'error' | 'ready'
  /** The API's total for this status, never counted on the web (spec M4-01 AC-3). */
  total: number
  leads: LeadListItem[]
  hasMore: boolean
  isLoadingMore: boolean
}

const range = (count: number) => Array.from({ length: count }, (_, index) => index + 1)

/**
 * The board's lists (spec M4-01 AC-2 to AC-6, AC-10): one `listLeads` request per status in the filter, with the
 * board's filters and sort, 20 at a time. The keys match the table's, so both views share the cache.
 */
export function useLeadBoard(state: LeadInboxState) {
  const statuses = boardStatuses(state)
  /** How many pages each status shows; a filter or sort change starts again at one ("Show 20 more", AC-6). */
  const filters = JSON.stringify(leadListQuery({ ...state, status: { values: [], mode: 'include' }, page: 1 }))
  const [shown, setShown] = useState<{ filters: string; pages: Partial<Record<LeadStatus, number>> }>({
    filters,
    pages: {},
  })
  const pages = shown.filters === filters ? shown.pages : {}
  const pagesOf = (status: LeadStatus) => pages[status] ?? 1

  const requests = statuses.flatMap((status) => range(pagesOf(status)).map((page) => ({ status, page })))
  const results = useQueries({
    queries: requests.map(({ status, page }) => {
      const query = boardColumnQuery(state, status, page)
      return {
        queryKey: [...LEADS_LIST_QUERY_KEY, query],
        queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/leads', { params: { query } })),
      }
    }),
  })

  const columns = statuses.map((status): BoardColumn => {
    const own = results.filter((_, index) => requests[index]!.status === status)
    const [first] = own
    const leads = own.flatMap((result) => result.data?.data ?? [])
    const total = first?.data?.meta.total ?? 0
    const base = { status, total, leads, hasMore: leads.length < total, isLoadingMore: own.some((r) => r.isPending) }
    if (own.some((result) => result.isError)) return { ...base, state: 'error' }
    if (!first?.data) return { ...base, state: 'loading', isLoadingMore: false }
    return { ...base, state: 'ready' }
  })

  const showMore = (status: LeadStatus) => setShown({ filters, pages: { ...pages, [status]: pagesOf(status) + 1 } })
  const retry = (status: LeadStatus) => {
    results.forEach((result, index) => {
      if (requests[index]!.status === status && result.isError) void result.refetch()
    })
  }

  const total = columns.reduce((sum, column) => sum + column.total, 0)
  return { columns, total, showMore, retry }
}

const MOVE_KEY = ['admin', 'leads', 'move'] as const
type Move = { lead: LeadListItem; status: LeadStatus }

/**
 * Moves a lead to another status with `updateLead`, the status only (spec M4-01 AC-8, AC-9, AC-11). No optimistic
 * move: the row waits, busy, and every list, the lead and the dashboard are asked again once the API agrees.
 */
export function useLeadMove() {
  const client = useQueryClient()
  const router = useRouter()
  const refresh = () =>
    Promise.all(
      [LEADS_LIST_QUERY_KEY, NEWEST_LEADS_QUERY_KEY, ADMIN_DASHBOARD_QUERY_KEY].map((queryKey) =>
        client.invalidateQueries({ queryKey }),
      ),
    )
  const mutation = useMutation({
    mutationKey: MOVE_KEY,
    meta: { waitFor: LEADS_LIST_QUERY_KEY },
    mutationFn: ({ lead, status }: Move) =>
      apiRequest(() =>
        sessionApiClient.PATCH('/api/v1/admin/leads/{id}', { params: { path: { id: lead.id } }, body: { status } }),
      ),
    onSuccess: (lead) => {
      client.setQueryData(leadDetailQueryKey(lead.id), lead)
      toast.success('Lead updated')
    },
    onError: (error) => {
      if (error instanceof ApiError && error.isUnauthorized) {
        router.replace(withNext(LOGIN_PAGE_LINK, `${window.location.pathname}${window.location.search}`))
        return
      }
      if (error instanceof ApiError && error.status === 404) {
        toast.error('This lead is no longer in your list')
        return refresh()
      }
      const message = error instanceof ApiError && error.kind === 'http' && error.status < 500 && error.message
      toast.error(message || 'We could not move the lead. Try again.')
    },
  })

  const moving = useMutationState({
    filters: { mutationKey: MOVE_KEY, status: 'pending' },
    select: (pending) => (pending.state.variables as Move | undefined)?.lead.id,
  })

  const move = (lead: LeadListItem, status: LeadStatus) => {
    if (status === lead.status || moving.includes(lead.id)) return
    mutation.mutate({ lead, status })
  }

  /** A drop on another status moves the lead; its own status, outside the board or Escape send nothing (AC-11). */
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const lead = (active.data.current as { lead?: LeadListItem } | undefined)?.lead
    if (lead && over) move(lead, over.id as LeadStatus)
  }

  return { move, onDragEnd, isMoving: (id: string) => moving.includes(id) }
}
