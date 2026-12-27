import {
  defaultShouldDehydrateQuery,
  type Mutation,
  MutationCache,
  type Query,
  QueryCache,
  QueryClient,
  type QueryKey,
} from '@tanstack/react-query'
import SuperJSON from 'superjson'

import { shouldRetryQuery } from '@/lib/api/retry'
import { reportError } from '@/lib/error-reporting'
import { refreshPublicSite } from '@/lib/public-site'

/** What a save says about itself (spec M9-05). Most saves say nothing: the shared rule below is enough. */
type SaveMeta = {
  /** A download: nothing changed, so nothing is refreshed. */
  savesNothing?: true
  /** The archived item's id (`true`: the id the save was called with). Its open page is not asked again: it would 404. */
  archived?: string | true
  /** Visitors can see the change: the public website is refreshed too. */
  updatesWebsite?: true
  /** The save stays busy until the open screens under this key show the new data. */
  waitFor?: QueryKey
}

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: SaveMeta
  }
}

/**
 * The one refresh rule (spec M9-05): after a successful save all admin data counts as old. The open screen asks again at
 * once, the others when they are opened. It runs after the save's own `onSuccess`, so an answer put on the item's page
 * is already there and an item dropped from the cache is not asked again.
 */
function refreshAfterSave(client: QueryClient, variables: unknown, meta: SaveMeta = {}) {
  if (meta.savesNothing) return
  const archivedId = meta.archived === true ? variables : meta.archived
  const isArchived = ({ queryKey }: Query) => archivedId !== undefined && queryKey.includes(archivedId)
  // The lead form reads a trip's dates from the public routes ('public-trip'); customers' own saves leave those alone.
  const isSavedData = ({ queryKey: [area] }: Query) =>
    area === 'admin' || (meta.updatesWebsite === true && String(area).startsWith('public'))

  void client.invalidateQueries({ predicate: (query) => isSavedData(query) && !isArchived(query) })
  void client.invalidateQueries({ predicate: isArchived, refetchType: 'none' })
  if (meta.updatesWebsite) void refreshPublicSite()
  // Joins the requests started above instead of sending them twice.
  if (meta.waitFor) return client.invalidateQueries({ queryKey: meta.waitFor }, { cancelRefetch: false })
}

export const createQueryClient = () =>
  new QueryClient({
    // The one place query and mutation failures are reported (spec M0-03, M7-03 AC-3); the rules drop what AC-4 skips.
    queryCache: new QueryCache({ onError: reportError }),
    mutationCache: new MutationCache({
      onError: reportError,
      onSettled: (_data, error, variables, _result, mutation: Mutation<unknown, unknown, unknown>, { client }) =>
        error ? undefined : refreshAfterSave(client, variables, mutation.meta),
    }),
    defaultOptions: {
      queries: { staleTime: 30 * 1000, retry: shouldRetryQuery },
      mutations: { retry: false },
      dehydrate: {
        serializeData: SuperJSON.serialize,
        shouldDehydrateQuery: (query) => defaultShouldDehydrateQuery(query) || query.state.status === 'pending',
      },
      hydrate: { deserializeData: SuperJSON.deserialize },
    },
  })
