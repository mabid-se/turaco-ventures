'use client'

import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { components } from '@/lib/api/generated/schema'
import {
  type BlockedFilters,
  blockedListQuery,
  ipBlocksSearch,
  type IpBlocksTab,
  type IpBlocksView,
  NO_BLOCKED_FILTERS,
  NO_REFUSED_FILTERS,
  parseIpBlocksView,
  type RefusedFilters,
  refusedListQuery,
} from '@/lib/ip-blocks'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

type CreateIpBlock = components['schemas']['CreateIpBlockDto']

const IP_BLOCKS_KEY = ['admin', 'ip-blocks'] as const

/**
 * `/admin/ip-blocks` (spec M7-09 AC-2): the open tab and its filters live in the URL. A change adds a history entry;
 * typing in a text filter replaces it, and Back restores the earlier view. A new tab starts with no filters.
 */
export function useIpBlocksView(initial: IpBlocksView) {
  const [view, setView] = useState(initial)

  useEffect(() => {
    const restore = () => setView(parseIpBlocksView(new URLSearchParams(window.location.search)))
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  const update = (next: IpBlocksView, how: 'push' | 'replace' = 'push') => {
    setView(next)
    const url = `${window.location.pathname}${ipBlocksSearch(next)}`
    if (how === 'push') window.history.pushState(null, '', url)
    else window.history.replaceState(null, '', url)
  }

  return {
    view,
    openTab: (tab: IpBlocksTab) => update({ tab, blocked: NO_BLOCKED_FILTERS, refused: NO_REFUSED_FILTERS }),
    setBlocked: (blocked: BlockedFilters, how?: 'push' | 'replace') => update({ ...view, blocked }, how),
    setRefused: (refused: RefusedFilters, how?: 'push' | 'replace') => update({ ...view, refused }, how),
  }
}

/** The blocks, newest first, 20 a page (AC-3). */
export function useBlockedList(filters: BlockedFilters) {
  const query = blockedListQuery(filters)
  const list = useQuery({
    queryKey: [...IP_BLOCKS_KEY, 'blocks', query],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/ip-blocks', { params: { query } })),
    placeholderData: keepPreviousData,
  })
  useSignInOn([list.error])
  return list
}

/** The refused requests, newest first, 20 a page (AC-4). */
export function useRefusedList(filters: RefusedFilters) {
  const query = refusedListQuery(filters)
  const list = useQuery({
    queryKey: [...IP_BLOCKS_KEY, 'refused', query],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/refused-requests', { params: { query } })),
    placeholderData: keepPreviousData,
  })
  useSignInOn([list.error])
  return list
}

/** Blocks an address by hand (AC-6); the blocks are asked again. */
export function useCreateIpBlock() {
  const client = useQueryClient()
  const create = useMutation({
    mutationFn: (body: CreateIpBlock) => apiRequest(() => sessionApiClient.POST('/api/v1/admin/ip-blocks', { body })),
    onSuccess: () => client.invalidateQueries({ queryKey: IP_BLOCKS_KEY }),
  })
  useSignInOn([create.error])
  return create
}

/** Unblocks now (AC-7); the blocks are asked again, also after a 404 or 409 (the list was out of date). */
export function useEndIpBlock() {
  const client = useQueryClient()
  const end = useMutation({
    mutationFn: (id: string) =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/ip-blocks/{id}', { params: { path: { id } } })),
    onSettled: (_data, error) => {
      if (!error || (error instanceof ApiError && (error.status === 404 || error.status === 409))) {
        void client.invalidateQueries({ queryKey: IP_BLOCKS_KEY })
      }
    },
  })
  useSignInOn([end.error])
  return end
}
