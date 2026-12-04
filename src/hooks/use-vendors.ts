'use client'

import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import { LOGIN_PAGE_LINK, withNext } from '@/lib/auth'
import {
  type CreateVendor,
  parseVendorList,
  type VendorChanges,
  type VendorDetail,
  vendorListQuery,
  vendorListSearch,
  type VendorListState,
} from '@/lib/vendors'
import { keepPreviousData, type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

/** Every vendor query starts with this key, so one invalidation refreshes the lists, counts and pages. */
export const VENDORS_QUERY_KEY = ['admin', 'vendors'] as const

const NETWORK_LINE = 'We could not reach the server. Please try again in a minute.'

/** Why a vendor request failed: the mockup's network line, or the API's message (spec M3-02 Error behavior). */
export const vendorFailureOf = (error: unknown) => {
  if (!(error instanceof ApiError)) return null
  return error.kind === 'network' ? NETWORK_LINE : error.message
}

/** Sends a signed-out person to sign in, back to this page with its URL state after. */
export function useSignInOn(errors: unknown[]) {
  const router = useRouter()
  const signedOut = errors.some((error) => error instanceof ApiError && error.isUnauthorized)
  useEffect(() => {
    if (signedOut) router.replace(withNext(LOGIN_PAGE_LINK, `${window.location.pathname}${window.location.search}`))
  }, [signedOut, router])
}

const countQuery = (archived: boolean) => ({
  queryKey: [...VENDORS_QUERY_KEY, 'count', archived],
  queryFn: () =>
    apiRequest(() =>
      sessionApiClient.GET('/api/v1/admin/vendors', { params: { query: { page: 1, pageSize: 1, archived } } }),
    ),
  select: (answer: { meta: { total: number } }) => answer.meta.total,
})

/**
 * The vendors list (spec M3-02 AC-1 to AC-6): the tab, search, chips and page live in the URL; one `listVendors`
 * request per state, plus the two tab counts, which ignore the filters. A change adds a history entry; typing in the
 * search replaces it.
 */
export function useVendorList(initial: VendorListState) {
  const [state, setState] = useState(initial)

  useEffect(() => {
    const restore = () => setState(parseVendorList(new URLSearchParams(window.location.search)))
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  const update = (next: VendorListState, how: 'push' | 'replace' = 'push') => {
    setState(next)
    const url = `${window.location.pathname}${vendorListSearch(next)}`
    if (how === 'push') window.history.pushState(null, '', url)
    else window.history.replaceState(null, '', url)
  }

  const query = vendorListQuery(state)
  const list = useQuery({
    queryKey: [...VENDORS_QUERY_KEY, 'list', query],
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/vendors', { params: { query } })),
    placeholderData: keepPreviousData,
  })
  const active = useQuery(countQuery(false))
  const archived = useQuery(countQuery(true))
  useSignInOn([list.error, active.error, archived.error])

  return {
    state,
    update,
    list,
    counts: { active: active.data ?? null, archived: archived.data ?? null },
    retry: () => void list.refetch(),
  }
}

const refreshVendors = (client: QueryClient) => client.invalidateQueries({ queryKey: VENDORS_QUERY_KEY })
export const vendorDetailKey = (id: string) => [...VENDORS_QUERY_KEY, 'detail', id]

/** One vendor with its linked hotels and vehicles (spec M3-02 AC-9, AC-11). */
export function useVendor(id: string) {
  const vendor = useQuery({
    queryKey: vendorDetailKey(id),
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/vendors/{id}', { params: { path: { id } } })),
  })
  useSignInOn([vendor.error])
  return vendor
}

/** "Add vendor" (spec M3-02 AC-8): the lists and counts are asked again. */
export function useCreateVendor() {
  const client = useQueryClient()
  const create = useMutation({
    mutationFn: (body: CreateVendor) => apiRequest(() => sessionApiClient.POST('/api/v1/admin/vendors', { body })),
    onSuccess: (vendor) => {
      client.setQueryData(vendorDetailKey(vendor.id), vendor)
      void refreshVendors(client)
    },
  })
  useSignInOn([create.error])
  return create
}

/** Saves changed Details (spec M3-02 AC-10); the answer becomes the vendor, and the lists are asked again. */
export function useUpdateVendor(id: string) {
  const client = useQueryClient()
  const update = useMutation({
    mutationFn: (body: VendorChanges) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/vendors/{id}', { params: { path: { id } }, body })),
    onSuccess: (vendor: VendorDetail) => {
      client.setQueryData(vendorDetailKey(id), vendor)
      void client.invalidateQueries({ queryKey: [...VENDORS_QUERY_KEY, 'list'] })
    },
  })
  useSignInOn([update.error])
  return update
}

/**
 * Archives a vendor (spec M3-02 AC-7). The lists and counts are asked again; its page is dropped, not asked again,
 * so an open vendor page does not flash "Vendor not found" before it goes back to the list.
 */
export function useArchiveVendor(id: string) {
  const client = useQueryClient()
  const archive = useMutation({
    mutationFn: () =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/vendors/{id}', { params: { path: { id } } })),
    onSuccess: () => {
      client.removeQueries({ queryKey: vendorDetailKey(id) })
      void refreshVendors(client)
    },
  })
  useSignInOn([archive.error])
  return archive
}
