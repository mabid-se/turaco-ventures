import { defaultShouldDehydrateQuery, MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import SuperJSON from 'superjson'

import { shouldRetryQuery } from '@/lib/api/retry'
import { reportError } from '@/lib/error-reporting'

export const createQueryClient = () =>
  new QueryClient({
    // The one place query and mutation failures are reported (spec M0-03, M7-03 AC-3); the rules drop what AC-4 skips.
    queryCache: new QueryCache({ onError: reportError }),
    mutationCache: new MutationCache({ onError: reportError }),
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
