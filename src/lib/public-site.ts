import SuperJSON from 'superjson'

import { reportError } from '@/lib/error-reporting'
import type { AppRouter } from '@/server/api/root'

/** Offline, signed out or not allowed: not reported, as for the API's own answers (spec M7-03 AC-4). */
const isExpected = (error: unknown) => {
  const { data, name } = error as { name?: string; data?: { httpStatus?: number } | null }
  return name === 'TRPCClientError' && (data?.httpStatus ?? 0) < 500
}

/**
 * Asks our own server to rebuild the public pages on their next visit (spec M9-05 AC-9). A failure is never shown: the
 * pages' 1 to 5 minute timers stay as a backup. The tRPC client loads only here, so no page pays for it up front.
 */
export async function refreshPublicSite() {
  try {
    const { createTRPCClient, httpLink } = await import('@trpc/client')
    const client = createTRPCClient<AppRouter>({
      links: [httpLink({ url: `${window.location.origin}/api/trpc`, transformer: SuperJSON })],
    })
    await client.publicSite.refresh.mutate()
  } catch (error) {
    if (!isExpected(error)) reportError(error)
  }
}
