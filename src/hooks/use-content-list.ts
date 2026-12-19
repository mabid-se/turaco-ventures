'use client'

import { useSignInOn } from '@/hooks/use-vendors'
import {
  type ContentChips,
  type ContentCreator,
  contentListQuery,
  contentListSearch,
  type ContentListState,
  type ContentTab,
  parseContentList,
} from '@/lib/content-list'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

export type ContentPage<Row> = { data: Row[]; meta: { page: number; pageSize: number; total: number } }
export type ContentQuery = ReturnType<typeof contentListQuery>

type ContentListOptions<Chips extends ContentChips, Row> = {
  /** The resource's query key, for example `['admin', 'destinations']`; one invalidation refreshes it all. */
  queryKey: readonly unknown[]
  chips: Chips
  initial: ContentListState<Chips>
  fetchPage: (query: ContentQuery) => Promise<ContentPage<Row>>
  /** A list without the Active and Archived tabs (the quotations, spec M4-11) asks for no tab counts. */
  withTabs?: boolean
  /** A list with a date range in the URL (the trip runs, spec M6-01 AC-3). */
  range?: boolean
}

/**
 * A content list (spec M3-03 AC-1 to AC-3, M3-08 Q1 C): the tab, search, chips and page live in the URL; one list
 * request per state, plus the two tab counts, which ignore the filters. A change adds a history entry; typing in the
 * search replaces it, and Back restores the earlier state.
 */
export function useContentList<Chips extends ContentChips, Row>(options: ContentListOptions<Chips, Row>) {
  const { queryKey, chips, initial, fetchPage, withTabs = true, range = false } = options
  const [state, setState] = useState(initial)

  useEffect(() => {
    const restore = () => setState(parseContentList(new URLSearchParams(window.location.search), chips, { range }))
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [chips, range])

  const update = (next: ContentListState<Chips>, how: 'push' | 'replace' = 'push') => {
    setState(next)
    const url = `${window.location.pathname}${contentListSearch(next)}`
    if (how === 'push') window.history.pushState(null, '', url)
    else window.history.replaceState(null, '', url)
  }

  const query = contentListQuery(state)
  const list = useQuery({
    queryKey: [...queryKey, 'list', query],
    queryFn: () => fetchPage(query),
    placeholderData: keepPreviousData,
  })
  const count = (tab: ContentTab) => ({
    queryKey: [...queryKey, 'count', tab],
    queryFn: () => fetchPage({ page: 1, pageSize: 1, ...(tab === 'archived' && { archived: true }) }),
    select: (answer: ContentPage<Row>) => answer.meta.total,
    enabled: withTabs,
  })
  const active = useQuery(count('active'))
  const archived = useQuery(count('archived'))
  useSignInOn([list.error, active.error, archived.error])

  return {
    state,
    update,
    list,
    counts: { active: active.data ?? null, archived: archived.data ?? null },
    retry: () => void list.refetch(),
  }
}

export type ContentList<Chips extends ContentChips = ContentChips, Row = unknown> = ReturnType<
  typeof useContentList<Chips, Row>
>

/**
 * The people who added at least one item of a list's kind, for its "Added by" chip (spec M3-10 AC-2, AC-8). Its key
 * sits under the list's own, so the list's refresh after a change asks for them again.
 */
export function useContentCreators(
  queryKey: readonly unknown[],
  fetchPeople: () => Promise<{ data: ContentCreator[] }>,
) {
  const people = useQuery({ queryKey: [...queryKey, 'creators'], queryFn: fetchPeople })
  useSignInOn([people.error])
  return { people: people.data?.data ?? [], failed: people.isError, retry: () => void people.refetch() }
}
