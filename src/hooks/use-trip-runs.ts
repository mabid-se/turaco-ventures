'use client'

import { ADMIN_DASHBOARD_QUERY_KEY } from '@/hooks/use-admin-dashboard'
import { type ContentQuery, useContentList } from '@/hooks/use-content-list'
import { usePickedTrip } from '@/hooks/use-quotation-pickers'
import { quotationKey } from '@/hooks/use-quotations'
import { useSignInOn } from '@/hooks/use-vendors'
import { ApiError, apiRequest, sessionApiClient } from '@/lib/api'
import type { operations } from '@/lib/api/generated/schema'
import type { ContentListState } from '@/lib/content-list'
import { type CreateTripRun, firstTripLine, TRIP_RUN_CHIPS, type TripRun, type TripRunChanges } from '@/lib/trip-runs'
import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

/** Every trip run query starts with this key (spec M6-01 Data and transaction behavior). */
export const TRIP_RUNS_QUERY_KEY = ['admin', 'trip-runs'] as const
export const tripRunKey = (id: string) => [...TRIP_RUNS_QUERY_KEY, id]
const tripRunSummaryKey = (id: string) => [...tripRunKey(id), 'summary']

type ListQuery = operations['listTripRuns']['parameters']['query']

const fetchTripRunsPage = (query: ContentQuery) =>
  apiRequest(() => sessionApiClient.GET('/api/v1/admin/trip-runs', { params: { query: query as ListQuery } }))

/** `/admin/trip-runs` (AC-2, AC-3): search, Status chip, start-date range and page in the URL; no tabs. */
export const useTripRunList = (initial: ContentListState<typeof TRIP_RUN_CHIPS>) =>
  useContentList({
    queryKey: TRIP_RUNS_QUERY_KEY,
    chips: TRIP_RUN_CHIPS,
    initial,
    fetchPage: fetchTripRunsPage,
    withTabs: false,
    range: true,
  })

/** One run (AC-7): a 404 is "not found"; any other failure can be asked again. */
export function useTripRun(id: string) {
  const run = useQuery({
    queryKey: tripRunKey(id),
    queryFn: () => apiRequest(() => sessionApiClient.GET('/api/v1/admin/trip-runs/{id}', { params: { path: { id } } })),
  })
  useSignInOn([run.error])
  const retry = () => void run.refetch()
  if (run.error instanceof ApiError && run.error.status === 404) return { status: 'not-found' as const, retry }
  if (run.isError) return { status: 'error' as const, retry }
  if (!run.data) return { status: 'loading' as const, retry }
  return { status: 'ready' as const, run: run.data, retry }
}

/**
 * One run's Overview figures (spec M6-02): never asked for a role without the summary (sales, AC-10). A 404 is "not
 * found"; a 403 keeps the API's message ("You are not assigned to this trip run", AC-9).
 */
export function useTripRunSummary(id: string, enabled: boolean) {
  const summary = useQuery({
    queryKey: tripRunSummaryKey(id),
    queryFn: () =>
      apiRequest(() => sessionApiClient.GET('/api/v1/admin/trip-runs/{id}/summary', { params: { path: { id } } })),
    enabled,
  })
  useSignInOn([summary.error])
  const retry = () => void summary.refetch()
  const { error } = summary
  if (!enabled) return { status: 'off' as const, retry }
  if (error instanceof ApiError && error.status === 404) return { status: 'not-found' as const, retry }
  if (error instanceof ApiError && error.status === 403) {
    return { status: 'forbidden' as const, message: error.message, retry }
  }
  if (summary.isError) return { status: 'error' as const, retry }
  if (!summary.data) return { status: 'loading' as const, retry }
  return { status: 'ready' as const, summary: summary.data, retry }
}

export type TripRunSummaryState = ReturnType<typeof useTripRunSummary>

/**
 * After a write: every list and run, the run's figures (spec M6-02), and the dashboard's "Upcoming trip runs"
 * (AC-12). An archived run's figures are not asked again: they would answer 404.
 */
function refreshTripRuns(client: QueryClient, run: TripRun, keep = true) {
  if (keep) {
    client.setQueryData(tripRunKey(run.id), run)
    void client.invalidateQueries({ queryKey: tripRunSummaryKey(run.id) })
  }
  void client.invalidateQueries({ queryKey: TRIP_RUNS_QUERY_KEY, predicate: (query) => query.queryKey[2] !== run.id })
  void client.invalidateQueries({ queryKey: ADMIN_DASHBOARD_QUERY_KEY })
}

/** "Create trip run" (AC-5). */
export function useCreateTripRun() {
  const client = useQueryClient()
  const create = useMutation({
    mutationFn: (body: CreateTripRun) => apiRequest(() => sessionApiClient.POST('/api/v1/admin/trip-runs', { body })),
    onSuccess: (run) => refreshTripRuns(client, run),
  })
  useSignInOn([create.error])
  return create
}

/** "Save changes" and the status steps (AC-8, AC-9): only the changed fields, or the status. */
export function useUpdateTripRun(id: string) {
  const client = useQueryClient()
  const update = useMutation({
    mutationFn: (body: TripRunChanges) =>
      apiRequest(() => sessionApiClient.PATCH('/api/v1/admin/trip-runs/{id}', { params: { path: { id } }, body })),
    onSuccess: (run) => refreshTripRuns(client, run),
  })
  useSignInOn([update.error])
  return update
}

/**
 * "Archive trip run" (AC-10): the lists and the dashboard are asked again. The page calls `forget` once it has left,
 * so its own data is dropped without a refetch that would answer 404 first.
 */
export function useArchiveTripRun(id: string) {
  const client = useQueryClient()
  const archive = useMutation({
    mutationFn: () =>
      apiRequest(() => sessionApiClient.DELETE('/api/v1/admin/trip-runs/{id}', { params: { path: { id } } })),
    onSuccess: () => refreshTripRuns(client, { id } as TripRun, false),
  })
  useSignInOn([archive.error])
  const forget = () => client.removeQueries({ queryKey: tripRunKey(id) })
  return { ...archive, forget }
}

/** The API's largest page: the pickers show the first 50 and search the rest. */
const FIRST_PAGE = { page: 1, pageSize: 50 }

/**
 * What "New trip run" picks from (AC-4, Q1 A, Q2 A): the accepted quotations, the published trips, and once one is
 * picked, the quotation (its trip line, travel date and lead) and the trip (its length, Day 0 and departures).
 */
export function useTripRunSources(picked: { quotationId: string; tripId: string }) {
  const quotations = useQuery({
    queryKey: ['admin', 'quotations', 'trip-run-options'],
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/quotations', {
          params: { query: { ...FIRST_PAGE, status: ['accepted'] } },
        }),
      ),
    select: (answer) => answer.data,
  })
  const trips = useQuery({
    queryKey: ['admin', 'trips', 'trip-run-options'],
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/trips', { params: { query: { ...FIRST_PAGE, status: ['published'] } } }),
      ),
    select: (answer) => answer.data,
  })
  const { quotationId } = picked
  const quotation = useQuery({
    queryKey: quotationKey(quotationId),
    queryFn: () =>
      apiRequest(() =>
        sessionApiClient.GET('/api/v1/admin/quotations/{id}', { params: { path: { id: quotationId } } }),
      ),
    enabled: Boolean(quotationId),
  })
  const line = quotation.data && quotationId ? firstTripLine(quotation.data) : null
  const quotationTrip = usePickedTrip(line?.tripId ?? '')
  const trip = usePickedTrip(picked.tripId)
  useSignInOn([quotations.error, trips.error, quotation.error])
  return {
    quotations: quotations.data ?? [],
    trips: trips.data ?? [],
    quotation: quotation.data ?? null,
    quotationTrip,
    trip,
  }
}
