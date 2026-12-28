'use client'

import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { createQueryClient } from './query-client'

let clientQueryClientSingleton: QueryClient | undefined = undefined

/** One query client per browser tab; a fresh one per server render. */
export const getQueryClient = () => {
  if (typeof window === 'undefined') return createQueryClient()
  clientQueryClientSingleton ??= createQueryClient()
  return clientQueryClientSingleton
}

/**
 * The query client for every page (spec M0-03). The tRPC browser client is not mounted here: it added about 40 KB to
 * every page (spec M7-02 AC-4). The one browser call, `refreshPublicSite` (spec M9-05), loads it after a save; a screen
 * that needs more wraps itself in `TRPCReactProvider` from `@/trpc/react`.
 */
const QueryProvider = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={getQueryClient()}>{children}</QueryClientProvider>
)

export default QueryProvider
